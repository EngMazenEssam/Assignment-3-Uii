
const STORAGE_KEY = 'smart-trip-planner'
const PENDING_ACTIONS_KEY = 'smart-trip-planner-pending-actions'

export function loadTrip() {
  try {
    const savedData = localStorage.getItem(STORAGE_KEY)

    return savedData ? JSON.parse(savedData) : null
  } catch {
    return null
  }
}

export function saveTrip(trip) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(trip))
    return true
  } catch {
    return false
  }
}

export function clearTrip() {
  try {
    localStorage.removeItem(STORAGE_KEY)
    localStorage.removeItem(PENDING_ACTIONS_KEY)
  } catch {
    // Ignore storage errors.
  }
}

export function loadPendingActions() {
  try {
    const savedActions = localStorage.getItem(PENDING_ACTIONS_KEY)

    if (!savedActions) return []

    const actions = JSON.parse(savedActions)

    return Array.isArray(actions) ? actions : []
  } catch {
    return []
  }
}

export function savePendingActions(actions) {
  try {
    if (!actions.length) {
      localStorage.removeItem(PENDING_ACTIONS_KEY)
      return true
    }

    localStorage.setItem(
      PENDING_ACTIONS_KEY,
      JSON.stringify(actions),
    )

    return true
  } catch {
    return false
  }
}
