
import { useState } from 'react'
import ActivityCard from './ActivityCard'
import {
  getDayTotals,
  formatDuration,
  formatCurrency,
} from '../utils/helpers'

export default function DayColumn({
  day,
  availableDays,
  currency,
  canDrag,
  onAddActivity,
  onEditActivity,
  onDeleteActivity,
  onRenameDay,
  onArchiveDay,
  onMoveActivity,
}) {
  const [isDragOver, setIsDragOver] = useState(false)

  const totals = getDayTotals(day)

  function handleDragOver(event) {
    if (!canDrag) return

    event.preventDefault()
    setIsDragOver(true)
  }

  function handleDragLeave(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsDragOver(false)
    }
  }

  function handleDrop(event) {
    event.preventDefault()
    setIsDragOver(false)

    if (!canDrag) return

    try {
      const data = JSON.parse(
        event.dataTransfer.getData('text/plain'),
      )

      if (!data.activityId || !data.sourceDayId) return

      onMoveActivity(
        data.sourceDayId,
        day.id,
        data.activityId,
      )
    } catch {
      // Ignore invalid drag data.
    }
  }

  return (
    <section
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex min-w-[280px] flex-col rounded-2xl border p-4 transition ${
        isDragOver
          ? 'border-emerald-600 bg-emerald-50 ring-2 ring-emerald-300'
          : 'border-stone-200 bg-stone-50'
      }`}
    >
      <div className="mb-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-semibold text-stone-900">
            {day.title}
          </h2>

          <span className="rounded-lg bg-white px-2 py-1 text-xs text-stone-500">
            {totals.activityCount}
          </span>
        </div>

        <p className="mt-1 text-xs text-stone-400">
          {day.date || 'Not scheduled'}
        </p>

        <div className="mt-3 flex justify-between text-xs text-stone-500">
          <span>{formatDuration(totals.totalDuration)}</span>
          <span>{formatCurrency(totals.totalCost, currency)}</span>
        </div>

        {totals.isOverpacked && (
          <p
            role="status"
            aria-live="polite"
            className="mt-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-medium text-red-700"
          >
            ⚠ Overpacked Day: More than 12 hours scheduled.
          </p>
        )}

        <div className="mt-3 flex gap-3">
          <button
            type="button"
            onClick={() => onRenameDay(day)}
            className="text-xs text-emerald-800 hover:underline"
          >
            Rename
          </button>

          <button
            type="button"
            onClick={() => onArchiveDay(day)}
            className="text-xs text-red-600 hover:underline"
          >
            Archive
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {day.activities.length > 0 ? (
          day.activities.map((activity, index) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              dayId={day.id}
              index={index}
              availableDays={availableDays}
              currency={currency}
              canDrag={canDrag}
              onEdit={() => onEditActivity(day.id, activity)}
              onDelete={() => onDeleteActivity(day.id, activity)}
              onMoveActivity={onMoveActivity}
            />
          ))
        ) : (
          <p className="rounded-xl border border-dashed border-stone-300 p-5 text-center text-sm text-stone-400">
            No activities yet. Add your first activity.
          </p>
        )}
      </div>

      <button
        type="button"
        onClick={() => onAddActivity(day.id)}
        className="mt-4 rounded-xl border border-dashed border-stone-300 py-3 text-sm text-stone-500 transition hover:border-emerald-600 hover:text-emerald-700"
      >
        + Add Activity
      </button>
    </section>
  )
}
