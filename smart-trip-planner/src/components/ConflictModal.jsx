
import { useState } from 'react'

function getTripInfo(trip) {
  if (!trip) {
    return {
      name: 'No trip data',
      destination: '-',
      budget: 0,
      currency: 'EGP',
      days: 0,
      activities: 0,
    }
  }

  const activeDays = (trip.days || []).filter(
    (day) => !day.archived,
  )

  const activities = activeDays.reduce(
    (total, day) => total + (day.activities || []).length,
    0,
  )

  return {
    name: trip.tripName || 'Untitled Trip',
    destination: trip.destination || '-',
    budget: Number(trip.budget) || 0,
    currency: trip.currency || 'EGP',
    days: activeDays.length,
    activities,
  }
}

function TripPreview({ title, trip, description }) {
  const info = getTripInfo(trip)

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
          <p className="font-medium">{info.name}</p>
        </div>

        <div>
          <p className="text-xs text-stone-500">Destination</p>
          <p className="font-medium">{info.destination}</p>
        </div>

        <div>
          <p className="text-xs text-stone-500">Budget</p>
          <p className="font-medium">
            {info.currency}{' '}
            {info.budget.toLocaleString('en-US')}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <p className="text-xs text-stone-500">Days</p>
            <p className="font-medium">{info.days}</p>
          </div>

          <div>
            <p className="text-xs text-stone-500">Activities</p>
            <p className="font-medium">{info.activities}</p>
          </div>
        </div>
      </div>
    </div>
  )
}

function ConflictModal({ conflict, onResolve }) {
  const [loading, setLoading] = useState('')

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
        role="dialog"
        aria-modal="true"
        aria-labelledby="conflict-title"
        className="w-full max-w-3xl rounded-2xl bg-[#faf9f6] p-6 shadow-2xl"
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
            and on the server. Choose which version you want
            to keep.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          <TripPreview
            title="Your Version"
            description="Changes saved on this device"
            trip={conflict.localTrip}
          />

          <TripPreview
            title="Server Version"
            description="The version currently stored online"
            trip={conflict.serverTrip}
          />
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
