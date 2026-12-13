
import { useRef, useState } from 'react'
import useDialogAccessibility from '../hooks/useDialogAccessibility'

const tripFields = [
  { key: 'tripName', label: 'Trip Name' },
  { key: 'destination', label: 'Destination' },
  { key: 'startDate', label: 'Start Date' },
  { key: 'endDate', label: 'End Date' },
  { key: 'budget', label: 'Budget' },
]

const dayFields = [
  { key: 'title', label: 'Day Name' },
  { key: 'date', label: 'Date' },
  { key: 'archived', label: 'Archived' },
]

const activityFields = [
  { key: 'title', label: 'Title' },
  { key: 'description', label: 'Description' },
  { key: 'category', label: 'Category' },
  { key: 'duration', label: 'Duration' },
  { key: 'cost', label: 'Cost' },
  { key: 'time', label: 'Time' },
]

function formatValue(value) {
  if (value === undefined || value === null || value === '') {
    return '—'
  }

  if (Array.isArray(value)) {
    return value.join(', ')
  }

  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No'
  }

  return String(value)
}

function compareFields(local, server, fields) {
  return fields
    .filter(({ key }) => {
      return formatValue(local?.[key]) !== formatValue(server?.[key])
    })
    .map(({ key, label }) => ({
      label,
      local: formatValue(local?.[key]),
      server: formatValue(server?.[key]),
    }))
}

function getDayName(trip, dayId) {
  const day = (trip?.days || []).find(
    (item) => item.id === dayId,
  )

  return day?.title || 'Unknown day'
}

function getActivities(trip) {
  return (trip?.days || []).flatMap((day) =>
    (day.activities || []).map((activity) => ({
      ...activity,
      dayId: day.id,
    })),
  )
}

function getConflictChanges(localTrip, serverTrip) {
  const tripChanges = compareFields(
    localTrip,
    serverTrip,
    tripFields,
  )

  const localDays = localTrip?.days || []
  const serverDays = serverTrip?.days || []

  const serverDayMap = new Map(
    serverDays.map((day) => [day.id, day]),
  )

  const localDayMap = new Map(
    localDays.map((day) => [day.id, day]),
  )

  const addedDays = localDays.filter(
    (day) => !serverDayMap.has(day.id),
  )

  const removedDays = serverDays.filter(
    (day) => !localDayMap.has(day.id),
  )

  const updatedDays = localDays.flatMap((day) => {
    const serverDay = serverDayMap.get(day.id)

    if (!serverDay) return []

    const changes = compareFields(
      day,
      serverDay,
      dayFields,
    )

    return changes.length
      ? [{ title: day.title, changes }]
      : []
  })

  const localActivities = getActivities(localTrip)
  const serverActivities = getActivities(serverTrip)

  const serverActivityMap = new Map(
    serverActivities.map((activity) => [
      activity.id,
      activity,
    ]),
  )

  const localActivityMap = new Map(
    localActivities.map((activity) => [
      activity.id,
      activity,
    ]),
  )

  const addedActivities = localActivities.filter(
    (activity) => !serverActivityMap.has(activity.id),
  )

  const removedActivities = serverActivities.filter(
    (activity) => !localActivityMap.has(activity.id),
  )

  const updatedActivities = localActivities.flatMap(
    (activity) => {
      const serverActivity = serverActivityMap.get(activity.id)

      if (!serverActivity) return []

      const changes = compareFields(
        {
          ...activity,
          day: getDayName(localTrip, activity.dayId),
        },
        {
          ...serverActivity,
          day: getDayName(serverTrip, serverActivity.dayId),
        },
        [
          ...activityFields,
          { key: 'day', label: 'Assigned Day' },
        ],
      )

      return changes.length
        ? [{ title: activity.title, changes }]
        : []
    },
  )

  return {
    tripChanges,
    addedDays,
    removedDays,
    updatedDays,
    addedActivities,
    removedActivities,
    updatedActivities,
  }
}

function TripPreview({ title, trip, description }) {
  const activeDays = (trip?.days || []).filter(
    (day) => !day.archived,
  )

  const activities = activeDays.reduce(
    (total, day) =>
      total + (day.activities || []).length,
    0,
  )

  return (
    <div className="rounded-xl border border-stone-200 bg-white p-5">
      <h3 className="font-semibold text-stone-900">
        {title}
      </h3>

      <p className="mt-1 text-sm text-stone-500">
        {description}
      </p>

      <div className="mt-5 space-y-3">
        <div>
          <p className="text-xs text-stone-500">Trip name</p>
          <p className="font-medium">
            {trip?.tripName || 'Untitled Trip'}
          </p>
        </div>

        <div>
          <p className="text-xs text-stone-500">Destination</p>
          <p className="font-medium">
            {trip?.destination || '—'}
          </p>
        </div>

        <div>
          <p className="text-xs text-stone-500">Budget</p>
          <p className="font-medium">
            {trip?.currency || 'EGP'}{' '}
            {Number(trip?.budget || 0).toLocaleString('en-US')}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-stone-500">Days</p>
            <p className="font-medium">{activeDays.length}</p>
          </div>

          <div>
            <p className="text-xs text-stone-500">Activities</p>
            <p className="font-medium">{activities}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function FieldChanges({ changes }) {
  return (
    <div className="mt-3 space-y-2">
      {changes.map((change) => (
        <div
          key={change.label}
          className="rounded-lg bg-stone-50 p-3"
        >
          <p className="mb-2 text-xs font-semibold text-stone-600">
            {change.label}
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-xs text-emerald-700">
                Your Version
              </p>
              <p className="break-words text-sm font-medium">
                {change.local}
              </p>
            </div>

            <div>
              <p className="text-xs text-blue-700">
                Server Version
              </p>
              <p className="break-words text-sm font-medium">
                {change.server}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

function ChangeSection({ title, count, children }) {
  if (!count) return null

  return (
    <section className="border-t border-stone-200 pt-4">
      <h3 className="font-semibold text-stone-800">
        {title} ({count})
      </h3>

      <div className="mt-3 space-y-3">
        {children}
      </div>
    </section>
  )
}

function ConflictModal({ conflict, onResolve }) {
  const dialogRef = useRef(null)
  const [loading, setLoading] = useState('')

  useDialogAccessibility(dialogRef, undefined, false)

  const localTrip = conflict?.localTrip
  const serverTrip = conflict?.serverTrip

  const changes = getConflictChanges(
    localTrip,
    serverTrip,
  )

  const totalChanges =
    changes.tripChanges.length +
    changes.addedDays.length +
    changes.removedDays.length +
    changes.updatedDays.length +
    changes.addedActivities.length +
    changes.removedActivities.length +
    changes.updatedActivities.length

  async function handleResolve(choice) {
    if (loading) return

    setLoading(choice)

    try {
      await onResolve(choice)
    } finally {
      setLoading('')
    }
  }

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 p-4"
      role="presentation"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby="conflict-title"
        className="max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-[#faf9f6] p-6 shadow-2xl"
      >
        <div className="mb-6">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-xl text-amber-700">
            !
          </div>

          <h2
            id="conflict-title"
            className="text-xl font-bold text-stone-900"
          >
            Sync Conflict Detected
          </h2>

          <p className="mt-2 text-sm leading-6 text-stone-600">
            Your trip has different versions on this device
            and on the server. Review the differences and
            choose which version you want to keep.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <TripPreview
            title="Your Version"
            description="Changes saved on this device"
            trip={localTrip}
          />

          <TripPreview
            title="Server Version"
            description="The version currently stored online"
            trip={serverTrip}
          />
        </div>

        <div className="mt-6 rounded-xl border border-stone-200 bg-white p-5">
          <div className="mb-5 flex items-center justify-between">
            <h3 className="text-lg font-bold text-stone-900">
              What Changed?
            </h3>

            <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              {totalChanges} differences
            </span>
          </div>

          {totalChanges === 0 ? (
            <p className="text-sm text-stone-500">
              No field-level differences were found.
              The server versions are different, but the
              displayed trip data is currently the same.
            </p>
          ) : (
            <div className="space-y-5">
              <ChangeSection
                title="Trip Information"
                count={changes.tripChanges.length}
              >
                <FieldChanges changes={changes.tripChanges} />
              </ChangeSection>

              <ChangeSection
                title="Added Days (Your Version)"
                count={changes.addedDays.length}
              >
                {changes.addedDays.map((day) => (
                  <p key={day.id} className="text-sm">
                    + {day.title}
                  </p>
                ))}
              </ChangeSection>

              <ChangeSection
                title="Removed Days (Your Version)"
                count={changes.removedDays.length}
              >
                {changes.removedDays.map((day) => (
                  <p key={day.id} className="text-sm">
                    - {day.title}
                  </p>
                ))}
              </ChangeSection>

              <ChangeSection
                title="Modified Days"
                count={changes.updatedDays.length}
              >
                {changes.updatedDays.map((day) => (
                  <div key={day.title}>
                    <p className="font-medium text-sm">
                      {day.title}
                    </p>
                    <FieldChanges changes={day.changes} />
                  </div>
                ))}
              </ChangeSection>

              <ChangeSection
                title="Added Activities (Your Version)"
                count={changes.addedActivities.length}
              >
                {changes.addedActivities.map((activity) => (
                  <p key={activity.id} className="text-sm">
                    + {activity.title} —{' '}
                    {getDayName(localTrip, activity.dayId)}
                  </p>
                ))}
              </ChangeSection>

              <ChangeSection
                title="Removed Activities (Your Version)"
                count={changes.removedActivities.length}
              >
                {changes.removedActivities.map((activity) => (
                  <p key={activity.id} className="text-sm">
                    - {activity.title} —{' '}
                    {getDayName(serverTrip, activity.dayId)}
                  </p>
                ))}
              </ChangeSection>

              <ChangeSection
                title="Modified Activities"
                count={changes.updatedActivities.length}
              >
                {changes.updatedActivities.map((activity) => (
                  <div key={activity.title}>
                    <p className="font-medium text-sm">
                      {activity.title}
                    </p>

                    <FieldChanges changes={activity.changes} />
                  </div>
                ))}
              </ChangeSection>
            </div>
          )}
        </div>

        <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            disabled={Boolean(loading)}
            onClick={() => handleResolve('server')}
            className="rounded-xl border border-stone-300 px-5 py-3 text-sm font-medium text-stone-700 transition hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading === 'server'
              ? 'Restoring...'
              : 'Use Server Version'}
          </button>

          <button
            type="button"
            disabled={Boolean(loading)}
            onClick={() => handleResolve('local')}
            className="rounded-xl bg-[#08634d] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#064d3d] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading === 'local'
              ? 'Saving...'
              : 'Keep My Version'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConflictModal
