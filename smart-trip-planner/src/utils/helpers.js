
export function createId() {
  return crypto.randomUUID()
}

export function getDayTotals(day) {
  const activities = day.activities || []

  const totalDuration = activities.reduce(
    (total, activity) => total + Number(activity.duration || 0),
    0,
  )

  const totalCost = activities.reduce(
    (total, activity) => total + Number(activity.cost || 0),
    0,
  )

  return {
    totalDuration,
    totalCost,
    activityCount: activities.length,
    isOverpacked: totalDuration > 720,
  }
}

export function getTripTotals(days) {
  return days.reduce(
    (totals, day) => {
      if (day.archived) return totals

      const dayTotals = getDayTotals(day)

      return {
        totalDuration: totals.totalDuration + dayTotals.totalDuration,
        totalCost: totals.totalCost + dayTotals.totalCost,
        activityCount: totals.activityCount + dayTotals.activityCount,
      }
    },
    {
      totalDuration: 0,
      totalCost: 0,
      activityCount: 0,
    },
  )
}

export function formatDuration(minutes) {
  const hours = Math.floor(minutes / 60)
  const remainingMinutes = minutes % 60

  if (hours === 0) return `${remainingMinutes} min`
  if (remainingMinutes === 0) return `${hours} hours`

  return `${hours}h ${remainingMinutes}m`
}


export function formatCurrency(amount, currency = 'EGP') {
  const labels = {
    EGP: 'L.E.',
    USD: 'USD',
    EUR: 'EUR',
  }

  const value = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0)

  return `${labels[currency] || 'L.E.'} ${value}`
}


export function filterDays(days, search, category) {
  const query = search.trim().toLowerCase()

  if (!query && category === 'All') return days

  return days
    .map((day) => ({
      ...day,
      activities: day.activities.filter((activity) => {
        const matchesSearch =
          !query ||
          activity.title.toLowerCase().includes(query) ||
          activity.description.toLowerCase().includes(query)

        const matchesCategory =
          category === 'All' ||
          (Array.isArray(activity.category)
            ? activity.category.includes(category)
            : activity.category === category)

        return matchesSearch && matchesCategory
      }),
    }))
    .filter((day) => day.activities.length > 0)
}
