
import { useMemo } from 'react'
import DayColumn from './DayColumn'
import { filterDays } from '../utils/helpers'

export default function ItineraryBoard({
  days,
  availableDays,
  search,
  category,
  currency,
  onAddActivity,
  onEditActivity,
  onDeleteActivity,
  onRenameDay,
  onArchiveDay,
  onMoveActivity,
}) {
  const filteredDays = useMemo(
    () => filterDays(days, search, category),
    [days, search, category],
  )

  const canDrag = !search.trim() && category === 'All'

  return (
    <div className="overflow-x-auto pb-4">
      {filteredDays.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
          {filteredDays.map((day) => (
            <DayColumn
              key={day.id}
              day={day}
              availableDays={availableDays}
              currency={currency}
              canDrag={canDrag}
              onAddActivity={onAddActivity}
              onEditActivity={onEditActivity}
              onDeleteActivity={onDeleteActivity}
              onRenameDay={onRenameDay}
              onArchiveDay={onArchiveDay}
              onMoveActivity={onMoveActivity}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-xl border border-dashed border-stone-300 p-8 text-center text-sm text-stone-500">
          No activities match your search.
        </p>
      )}
    </div>
  )
}
