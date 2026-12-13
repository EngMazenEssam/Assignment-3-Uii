
export function validateActivity(activity) {
  const errors = {}

  const title = activity.title?.trim() || ''
  const description = activity.description ?? ''
  const duration = Number(activity.duration)
  const cost = Number(activity.cost)

  const categories = Array.isArray(activity.category)
    ? activity.category
    : [activity.category]

  if (!title) {
    errors.title = 'Activity title is required'
  }

  if (typeof description !== 'string') {
    errors.description = 'Description must be text'
  }

  if (
    activity.duration === '' ||
    !Number.isInteger(duration) ||
    duration <= 0
  ) {
    errors.duration = 'Duration must be a positive number of minutes'
  }

  if (
    activity.cost === '' ||
    !Number.isFinite(cost) ||
    cost < 0
  ) {
    errors.cost = 'Cost must be zero or greater'
  }

  if (!categories.some((category) => category?.trim())) {
    errors.category = 'Choose at least one category'
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  }
}

export function validateDayName(name) {
  if (!name || !name.trim()) {
    return 'Day name is required'
  }

  return ''
}
