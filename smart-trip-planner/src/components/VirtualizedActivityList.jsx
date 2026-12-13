
import { useEffect, useState } from 'react'
import ActivityCard from './ActivityCard'

const ROW_HEIGHT = 320
const VIEWPORT_HEIGHT = 560
const OVERSCAN = 2

export default function VirtualizedActivityList({
  day,
  availableDays,
  currency,
  canDrag,
  onEditActivity,
  onDeleteActivity,
  onMoveActivity,
}) {
  const [scrollTop, setScrollTop] = useState(0)

  const activities = day.activities
  const isVirtualized = activities.length > 30

  useEffect(() => {
    setScrollTop(0)
  }, [day.id])

  const startIndex = isVirtualized
    ? Math.max(
        0,
        Math.floor(scrollTop / ROW_HEIGHT) - OVERSCAN,
      )
    : 0

  const endIndex = isVirtualized
    ? Math.min(
        activities.length,
        Math.ceil(
          (scrollTop + VIEWPORT_HEIGHT) / ROW_HEIGHT,
        ) + OVERSCAN,
      )
    : activities.length

  const visibleActivities = activities.slice(
    startIndex,
    endIndex,
  )

  function renderActivity(activity, index) {
    return (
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
    )
  }

  if (!isVirtualized) {
    return (
      <div className="flex flex-col gap-3">
        {activities.map((activity, index) =>
          renderActivity(activity, index),
        )}
      </div>
    )
  }

  return (
    <div
      className="overflow-y-auto"
      style={{ maxHeight: VIEWPORT_HEIGHT }}
      onScroll={(event) =>
        setScrollTop(event.currentTarget.scrollTop)
      }
    >
      <div
        style={{
          height: activities.length * ROW_HEIGHT,
          position: 'relative',
        }}
      >
        {visibleActivities.map((activity, index) => {
          const actualIndex = startIndex + index

          return (
            <div
              key={activity.id}
              style={{
                position: 'absolute',
                top: actualIndex * ROW_HEIGHT,
                left: 0,
                right: 0,
                height: ROW_HEIGHT - 12,
                overflowY: 'auto',
              }}
            >
              {renderActivity(activity, actualIndex)}
            </div>
          )
        })}
      </div>
    </div>
  )
}
