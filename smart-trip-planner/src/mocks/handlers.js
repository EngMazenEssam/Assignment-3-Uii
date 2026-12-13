
import { http, HttpResponse, delay } from 'msw'

let serverTrip = null
let serverVersion = 0

function getTime(value) {
  return value ? new Date(value).getTime() : 0
}

// Merge days and activities using their modification timestamps.
function mergeTrips(server, client) {
  if (!server) return client

  const serverDays = server.days || []
  const clientDays = client.days || []

  const dayMap = new Map()

  for (const day of serverDays) {
    dayMap.set(day.id, day)
  }

  for (const day of clientDays) {
    const oldDay = dayMap.get(day.id)

    if (
      !oldDay ||
      getTime(day.lastModifiedAt) >
        getTime(oldDay.lastModifiedAt)
    ) {
      dayMap.set(day.id, {
        ...oldDay,
        ...day,
      })
    }
  }

  // Collect activities from both versions.
  const activityMap = new Map()

  for (const day of [...serverDays, ...clientDays]) {
    for (const activity of day.activities || []) {
      const oldActivity = activityMap.get(activity.id)

      if (
        !oldActivity ||
        getTime(activity.lastModifiedAt) >
          getTime(oldActivity.lastModifiedAt)
      ) {
        activityMap.set(activity.id, activity)
      }
    }
  }

  const mergedDays = [...dayMap.values()].map((day) => ({
    ...day,
    activities: [...activityMap.values()].filter(
      (activity) => activity.dayId === day.id,
    ),
  }))

  return {
    ...server,
    ...client,
    days: mergedDays,
  }
}

function createConflictResponse() {
  return HttpResponse.json(
    {
      message: 'Version conflict',
      trip: serverTrip,
      version: serverVersion,
    },
    { status: 409 },
  )
}

export const handlers = [
  http.get('/api/trip', async () => {
    await delay(300)

    return HttpResponse.json({
      trip: serverTrip,
      version: serverVersion,
    })
  }),

  http.put('/api/trip', async ({ request }) => {
    await delay(500)

    const data = await request.json()
    const mockError = request.headers.get('x-mock-error')

    if (!data.trip || !Array.isArray(data.trip.days)) {
      return HttpResponse.json(
        { message: 'Invalid trip data' },
        { status: 400 },
      )
    }

    // Simulate a server failure.
    if (mockError === '500') {
      return HttpResponse.json(
        { message: 'Simulated server error' },
        { status: 500 },
      )
    }

    // Simulate a version conflict.
    if (mockError === '409') {
      serverVersion++
      return createConflictResponse()
    }

    // Reject outdated versions.
    if (data.version !== serverVersion) {
      return createConflictResponse()
    }

    // Apply Last-Write-Wins merging.
    serverTrip = mergeTrips(serverTrip, data.trip)

    serverVersion++

    return HttpResponse.json({
      message: 'Trip saved successfully',
      trip: serverTrip,
      version: serverVersion,
    })
  }),
]
