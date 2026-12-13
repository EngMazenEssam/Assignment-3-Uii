
const STORAGE_KEY = 'smart-trip-planner'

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
  localStorage.removeItem(STORAGE_KEY)
}
