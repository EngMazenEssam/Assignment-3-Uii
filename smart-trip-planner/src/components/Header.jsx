
import { formatCurrency, getTripTotals } from '../utils/helpers'

export default function Header({ trip, days, currency }) {
  const totals = getTripTotals(days)
  const activeDays = days.filter((day) => !day.archived).length
  const remaining = trip.budget - totals.totalCost

  return (
    <header className="flex flex-wrap items-center justify-between gap-5 border-b border-stone-200 pb-6">
      <div>
        <p className="text-sm font-medium text-emerald-700">
          YOUR TRAVEL WORKSPACE
        </p>

        <h1 className="mt-2 text-3xl font-bold tracking-tight text-stone-900">
          {trip.name}
        </h1>

        <p className="mt-2 text-sm text-stone-500">
          {trip.destination} · {trip.startDate} — {trip.endDate}
        </p>
      </div>

      <div className="flex flex-wrap gap-6">
        <div>
          <p className="text-xs text-stone-500">Trip budget</p>
          <p className="mt-1 font-semibold">
            {formatCurrency(trip.budget, currency)}
          </p>
        </div>

        <div>
          <p className="text-xs text-stone-500">Total spending</p>
          <p className="mt-1 font-semibold">
            {formatCurrency(totals.totalCost, currency)}
          </p>
        </div>

        <div>
          <p className="text-xs text-stone-500">Remaining</p>
          <p className={`mt-1 font-semibold ${
            remaining < 0 ? 'text-red-600' : 'text-emerald-700'
          }`}>
            {formatCurrency(remaining, currency)}
          </p>
        </div>

        <div>
          <p className="text-xs text-stone-500">Activities</p>
          <p className="mt-1 font-semibold">
            {totals.activityCount}
          </p>
        </div>

        <div>
          <p className="text-xs text-stone-500">Active days</p>
          <p className="mt-1 font-semibold text-emerald-700">
            {activeDays} days
          </p>
        </div>
      </div>
    </header>
  )
}
