
const API_URL = '/api/trip'

function getMockError() {
  try {
    const mode = localStorage.getItem('trip-mock-error')

    // Each simulated error happens only once.
    if (mode) {
      localStorage.removeItem('trip-mock-error')
    }

    return mode
  } catch {
    return null
  }
}

export function setMockErrorMode(mode) {
  if (!['500', '409', null].includes(mode)) {
    throw new Error('Invalid mock error mode')
  }

  try {
    if (mode) {
      localStorage.setItem('trip-mock-error', mode)
    } else {
      localStorage.removeItem('trip-mock-error')
    }
  } catch {
    throw new Error('Could not update mock error mode')
  }
}

export async function getTrip() {
  const response = await fetch(API_URL)

  if (!response.ok) {
    throw new Error('Could not load trip')
  }

  return response.json()
}

export async function saveTripToServer(trip, version = 0) {
  const mockError = getMockError()

  const headers = {
    'Content-Type': 'application/json',
  }

  if (mockError) {
    headers['x-mock-error'] = mockError
  }

  const response = await fetch(API_URL, {
    method: 'PUT',
    headers,
    body: JSON.stringify({
      trip,
      version,
    }),
  })

  const data = await response.json()

  if (!response.ok) {
    const error = new Error(
      data.message || 'Could not save trip',
    )

    error.status = response.status
    error.data = data

    throw error
  }

  return data
}
