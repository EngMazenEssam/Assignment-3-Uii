
const categories = [
  'Food',
  'Transit',
  'Sightseeing',
  'Hotel',
  'Entertainment',
]

const activityNames = [
  'Visit Egyptian Museum',
  'Explore Local Market',
  'Visit Historical Site',
  'Lunch at Restaurant',
  'Dinner by the Nile',
  'Airport Transfer',
  'Hotel Check-in',
  'Shopping Trip',
  'City Walking Tour',
  'Visit Art Gallery',
  'Explore Old Streets',
  'Visit Local Park',
  'Boat Trip',
  'Coffee Break',
  'Visit Cultural Center',
]

export function createSeedTrip(currentTrip) {
  const now = new Date()

  const days = Array.from({ length: 12 }, (_, dayIndex) => {
    const date = new Date(now)
    date.setDate(date.getDate() + dayIndex)

    const activities = Array.from(
      { length: 45 },
      (_, activityIndex) => {
        const category =
          categories[activityIndex % categories.length]

        return {
          id: crypto.randomUUID(),
          dayId: '',
          title:
            activityNames[
              activityIndex % activityNames.length
            ] + ` ${activityIndex + 1}`,
          description:
            `Explore and enjoy this ${category.toLowerCase()} activity during your trip.`,
          duration: [30, 45, 60, 90, 120][
            activityIndex % 5
          ],
          cost: 100 + (activityIndex % 10) * 75,
          category,
          time: '10:00 AM',
          version: 1,
          lastModifiedAt: now.toISOString(),
        }
      },
    )

    const dayId = crypto.randomUUID()

    activities.forEach((activity) => {
      activity.dayId = dayId
    })

    return {
      id: dayId,
      title: `Day ${dayIndex + 1}`,
      date: date.toISOString().slice(0, 10),
      activities,
      archived: false,
      version: 1,
      lastModifiedAt: now.toISOString(),
    }
  })

  return {
    ...currentTrip,
    days,
    past: [],
    future: [],
  }
}
