
export const trip = {
  name: 'Summer in Egypt',
  destination: 'Cairo, Egypt',
  startDate: 'June 12',
  endDate: 'June 16, 2027',
  budget: 12000,
  currency: 'EGP',
}

export const days = [
  {
    id: 'ideas',
    title: 'Unscheduled Ideas',
    date: 'Not scheduled',
    activities: [
      {
        id: 'a1',
        title: 'Visit Egyptian Museum',
        description: 'Explore ancient Egyptian history and collections.',
        category: 'Sightseeing',
        duration: 120,
        cost: 550,
        time: 'Anytime',
      },
      {
        id: 'a2',
        title: 'Dinner by the Nile',
        description: 'Enjoy a relaxing dinner overlooking the river.',
        category: 'Food',
        duration: 90,
        cost: 700,
        time: 'Evening',
      },
    ],
  },
  {
    id: 'day1',
    title: 'Arrival',
    date: 'June 12',
    activities: [
      {
        id: 'a3',
        title: 'Airport Transfer',
        description: 'Travel from the airport to the hotel.',
        category: 'Transit',
        duration: 60,
        cost: 600,
        time: '10:00 AM',
      },
      {
        id: 'a4',
        title: 'Hotel Check-in',
        description: 'Check in and settle into your room.',
        category: 'Hotel',
        duration: 60,
        cost: 1500,
        time: '12:00 PM',
      },
    ],
  },
  {
    id: 'day2',
    title: 'Exploring Cairo',
    date: 'June 13',
    activities: [
      {
        id: 'a5',
        title: 'Visit the Pyramids',
        description: 'Discover the Giza pyramids and the Sphinx.',
        category: 'Sightseeing',
        duration: 180,
        cost: 900,
        time: '09:00 AM',
      },
      {
        id: 'a6',
        title: 'Lunch at a restaurant',
        description: 'Try some traditional Egyptian dishes.',
        category: 'Food',
        duration: 60,
        cost: 450,
        time: '02:00 PM',
      },
    ],
  },
  {
    id: 'day3',
    title: 'Departure',
    date: 'June 14',
    activities: [
      {
        id: 'a7',
        title: 'Hotel Check-out',
        description: 'Pack your bags and check out.',
        category: 'Hotel',
        duration: 60,
        cost: 0,
        time: '09:00 AM',
      },
      {
        id: 'a8',
        title: 'Airport Transfer',
        description: 'Travel to the airport for your flight.',
        category: 'Transit',
        duration: 60,
        cost: 700,
        time: '11:00 AM',
      },
    ],
  },
]
