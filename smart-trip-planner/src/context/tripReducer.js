
import { createId } from '../utils/helpers'

export const initialTripState = {
  tripName: 'Summer in Egypt',
  destination: 'Cairo, Egypt',
  budget: 12000,
  currency: 'EGP',
  days: [],
  deletedActivityIds: [],
  past: [],
  future: [],
}

function getSnapshot(state) {
  const snapshot = { ...state }

  delete snapshot.past
  delete snapshot.future

  return snapshot
}

function saveHistory(state, changes) {
  return {
    ...state,
    ...changes,
    past: [...state.past, getSnapshot(state)].slice(-50),
    future: [],
  }
}

function updateDay(state, dayId, changes) {
  const dayExists = state.days.some((day) => day.id === dayId)

  if (!dayExists) return state

  const days = state.days.map((day) => {
    if (day.id !== dayId) return day

    return {
      ...day,
      ...changes,
      version: (day.version || 0) + 1,
      lastModifiedAt: new Date().toISOString(),
    }
  })

  return saveHistory(state, { days })
}

function updateDayActivities(state, dayId, activities) {
  return updateDay(state, dayId, { activities })
}

export function tripReducer(state, action) {
  switch (action.type) {
    case 'LOAD_TRIP': {
      const data = action.payload

      return {
        ...initialTripState,
        ...data,

        deletedActivityIds: [
          ...new Set(data.deletedActivityIds || []),
        ],

        days: (data.days || []).map((day) => {
          const dayId = day.id || createId()

          return {
            ...day,
            id: dayId,
            version: day.version || 1,
            lastModifiedAt:
              day.lastModifiedAt || new Date().toISOString(),

            activities: (day.activities || []).map((activity) => ({
              ...activity,
              id: activity.id || createId(),
              dayId,
              version: activity.version || 1,
              lastModifiedAt:
                activity.lastModifiedAt || new Date().toISOString(),
            })),
          }
        }),

        past: [],
        future: [],
      }
    }

    case 'ADD_DAY': {
      const day = action.payload

      const newDay = {
        id: createId(),
        title: day.title || 'New Day',
        date: day.date || '',
        activities: [],
        archived: false,
        version: 1,
        lastModifiedAt: new Date().toISOString(),
      }

      return saveHistory(state, {
        days: [...state.days, newDay],
      })
    }

    case 'RENAME_DAY': {
      const { dayId, title } = action.payload

      if (!title.trim()) return state

      return updateDay(state, dayId, {
        title: title.trim(),
      })
    }

    case 'ARCHIVE_DAY': {
      const { dayId } = action.payload

      return updateDay(state, dayId, {
        archived: true,
      })
    }

    case 'RESTORE_DAY': {
      const { dayId } = action.payload

      return updateDay(state, dayId, {
        archived: false,
      })
    }

    case 'ADD_ACTIVITY': {
      const { dayId, activity } = action.payload

      const day = state.days.find((item) => item.id === dayId)

      if (!day) return state

      const newActivity = {
        id: createId(),
        dayId,
        title: activity.title,
        description: activity.description || '',
        duration: Number(activity.duration),
        cost: Number(activity.cost),
        category: activity.category,
        time: activity.time || '',
        version: 1,
        lastModifiedAt: new Date().toISOString(),
      }

      return updateDayActivities(state, dayId, [
        ...day.activities,
        newActivity,
      ])
    }

    case 'UPDATE_ACTIVITY': {
      const { dayId, activityId, updates } = action.payload

      const day = state.days.find((item) => item.id === dayId)

      if (!day) return state

      const activityExists = day.activities.some(
        (item) => item.id === activityId,
      )

      if (!activityExists) return state

      const activities = day.activities.map((activity) => {
        if (activity.id !== activityId) return activity

        return {
          ...activity,
          ...updates,
          duration: Number(updates.duration ?? activity.duration),
          cost: Number(updates.cost ?? activity.cost),
          version: (activity.version || 0) + 1,
          lastModifiedAt: new Date().toISOString(),
        }
      })

      return updateDayActivities(state, dayId, activities)
    }

    case 'DELETE_ACTIVITY': {
      const { dayId, activityId } = action.payload

      const day = state.days.find((item) => item.id === dayId)

      if (!day) return state

      const activityExists = day.activities.some(
        (activity) => activity.id === activityId,
      )

      if (!activityExists) return state

      const days = state.days.map((item) => {
        if (item.id !== dayId) return item

        return {
          ...item,
          activities: item.activities.filter(
            (activity) => activity.id !== activityId,
          ),
          version: (item.version || 0) + 1,
          lastModifiedAt: new Date().toISOString(),
        }
      })

      const deletedActivityIds = [
        ...new Set([
          ...(state.deletedActivityIds || []),
          activityId,
        ]),
      ]

      return saveHistory(state, {
        days,
        deletedActivityIds,
      })
    }

    case 'MOVE_ACTIVITY': {
      const {
        sourceDayId,
        targetDayId,
        activityId,
        targetIndex,
      } = action.payload

      const sourceDay = state.days.find(
        (day) => day.id === sourceDayId,
      )

      const targetDay = state.days.find(
        (day) => day.id === targetDayId,
      )

      if (!sourceDay || !targetDay) return state

      const activityIndex = sourceDay.activities.findIndex(
        (activity) => activity.id === activityId,
      )

      if (activityIndex === -1) return state

      const activities = [...sourceDay.activities]
      const [activity] = activities.splice(activityIndex, 1)

      const updatedActivity = {
        ...activity,
        dayId: targetDayId,
        version: (activity.version || 0) + 1,
        lastModifiedAt: new Date().toISOString(),
      }

      if (sourceDayId === targetDayId) {
        const index =
          targetIndex === undefined
            ? activities.length
            : Math.max(
                0,
                Math.min(targetIndex, activities.length),
              )

        activities.splice(index, 0, updatedActivity)

        return updateDayActivities(
          state,
          sourceDayId,
          activities,
        )
      }

      const targetActivities = [...targetDay.activities]

      const index =
        targetIndex === undefined
          ? targetActivities.length
          : Math.max(
              0,
              Math.min(targetIndex, targetActivities.length),
            )

      targetActivities.splice(index, 0, updatedActivity)

      const days = state.days.map((day) => {
        if (day.id === sourceDayId) {
          return {
            ...day,
            activities,
            version: (day.version || 0) + 1,
            lastModifiedAt: new Date().toISOString(),
          }
        }

        if (day.id === targetDayId) {
          return {
            ...day,
            activities: targetActivities,
            version: (day.version || 0) + 1,
            lastModifiedAt: new Date().toISOString(),
          }
        }

        return day
      })

      return saveHistory(state, { days })
    }

    case 'SET_BUDGET': {
      const budget = Number(action.payload.budget)

      if (!Number.isFinite(budget) || budget < 0) {
        return state
      }

      if (budget === state.budget) {
        return state
      }

      return saveHistory(state, { budget })
    }

    case 'RENAME_TRIP': {
      const tripName = action.payload.trim()

      if (!tripName) return state

      return saveHistory(state, { tripName })
    }

    case 'UNDO': {
      if (state.past.length === 0) return state

      const previous = state.past[state.past.length - 1]

      return {
        ...state,
        ...previous,
        past: state.past.slice(0, -1),
        future: [getSnapshot(state), ...state.future],
      }
    }

    case 'REDO': {
      if (state.future.length === 0) return state

      const next = state.future[0]

      return {
        ...state,
        ...next,
        past: [...state.past, getSnapshot(state)],
        future: state.future.slice(1),
      }
    }

    default:
      return state
  }
}
