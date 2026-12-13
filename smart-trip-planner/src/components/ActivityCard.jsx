
import { memo } from 'react'
import { formatCurrency } from '../utils/helpers'

const categoryStyles = {
  Food: 'bg-orange-50 text-orange-700',
  Transit: 'bg-blue-50 text-blue-700',
  Sightseeing: 'bg-emerald-50 text-emerald-700',
  Hotel: 'bg-purple-50 text-purple-700',
  Entertainment: 'bg-pink-50 text-pink-700',
}

function ActivityCard({
  activity,
  dayId,
  index,
  availableDays,
  currency,
  canDrag,
  onEdit,
  onDelete,
  onMoveActivity,
}) {
  const categoryStyle =
    categoryStyles[activity.category] ||
    'bg-stone-100 text-stone-700'

  function handleDragStart(event) {
    event.dataTransfer.setData(
      'text/plain',
      JSON.stringify({
        sourceDayId: dayId,
        activityId: activity.id,
      }),
    )

    event.dataTransfer.effectAllowed = 'move'
  }

  function handleDrop(event) {
    event.preventDefault()
    event.stopPropagation()

    if (!canDrag) return

    try {
      const data = JSON.parse(
        event.dataTransfer.getData('text/plain'),
      )

      if (!data.activityId || !data.sourceDayId) return

      if (
        data.sourceDayId === dayId &&
        data.activityId === activity.id
      ) {
        return
      }

      let targetIndex = index

      if (data.sourceDayId === dayId) {
        const sourceIndex = availableDays
          .find((day) => day.id === dayId)
          ?.activities.findIndex(
            (item) => item.id === data.activityId,
          )

        if (sourceIndex !== -1 && sourceIndex < index) {
          targetIndex--
        }
      }

      onMoveActivity(
        data.sourceDayId,
        dayId,
        data.activityId,
        targetIndex,
      )
    } catch {
      // Ignore invalid drag data.
    }
  }

  return (
    <article
      draggable={canDrag}
      onDragStart={handleDragStart}
      onDragOver={(event) => {
        if (!canDrag) return
        event.preventDefault()
        event.stopPropagation()
      }}
      onDrop={handleDrop}
      className={`rounded-xl border border-stone-200 bg-white p-4 transition hover:border-emerald-300 hover:shadow-sm ${canDrag ? 'cursor-grab active:cursor-grabbing' : ''
        }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className={`rounded-md px-2 py-1 text-xs font-medium ${categoryStyle}`}>
          {activity.category}
        </span>

        <span className="text-xs text-stone-400">
          {activity.time || 'No time set'}
        </span>
      </div>

      <h3 className="mt-4 font-semibold text-stone-900">
        {activity.title}
      </h3>

      <p className="mt-2 text-sm leading-6 text-stone-500">
        {activity.description}
      </p>

      <div className="mt-5 flex items-center justify-between border-t border-stone-100 pt-3 text-xs text-stone-500">
        <span>{activity.duration} min</span>

        <span className="font-semibold text-stone-800">
          {formatCurrency(activity.cost, currency)}
        </span>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-end gap-3">
        <button
          type="button"
          onClick={onEdit}
          aria-label={`Edit ${activity.title}`}
          className="text-xs font-medium text-emerald-800 hover:underline"
        >
          Edit
        </button>

        <button
          type="button"
          onClick={onDelete}
          aria-label={`Delete ${activity.title}`}
          className="text-xs font-medium text-red-600 hover:underline"
        >
          Delete
        </button>
      </div>

      {availableDays.length > 1 && (
        <div className="mt-3 border-t border-stone-100 pt-3">
          <p className="mb-1 block text-xs text-stone-500">
            Move activity to another day
          </p>

          <select
            value=""
            aria-label={`Move ${activity.title} to another day`}
            onChange={(event) => {
              if (!event.target.value) return

              onMoveActivity(
                dayId,
                event.target.value,
                activity.id,
              )
            }}
            className="w-full rounded-lg border border-stone-200 bg-white px-2 py-2 text-xs"
          >
            <option value="">Choose a day...</option>

            {availableDays
              .filter((day) => day.id !== dayId)
              .map((day) => (
                <option key={day.id} value={day.id}>
                  {day.title}
                </option>
              ))}
          </select>
        </div>
      )}
    </article>
  )
}

export default memo(ActivityCard)
