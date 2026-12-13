
import { useState } from 'react'
import { formatCurrency, getTripTotals } from '../utils/helpers'

export default function Header({
  trip,
  days,
  currency,
  onBudgetChange,
}) {
  const totals = getTripTotals(days)
  const activeDays = days.filter((day) => !day.archived).length
  const remaining = trip.budget - totals.totalCost

  const [budgetError, setBudgetError] = useState('')

  function handleBudgetSubmit(event) {
    event.preventDefault()

    const rawBudget = new FormData(event.currentTarget).get('budget')
    const budget = Number(rawBudget)

    if (
      rawBudget === '' ||
      !Number.isFinite(budget) ||
      budget < 0
    ) {
      setBudgetError('Enter a valid budget')
      return
    }

    onBudgetChange(budget)
    setBudgetError('')
  }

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

          <form onSubmit={handleBudgetSubmit} className="mt-2">
            <label htmlFor="trip-budget" className="sr-only">
              New trip budget
            </label>

            <div className="flex gap-2">
              <input
                key={trip.budget}
                id="trip-budget"
                name="budget"
                type="number"
                min="0"
                step="1"
                defaultValue={trip.budget}
                className="w-24 rounded-lg border border-stone-300 px-2 py-1 text-xs"
                aria-invalid={Boolean(budgetError)}
              />

              <button
                type="submit"
                className="rounded-lg bg-emerald-800 px-3 py-1 text-xs text-white"
              >
                Update
              </button>
            </div>

            {budgetError && (
              <p role="alert" className="mt-1 text-xs text-red-600">
                {budgetError}
              </p>
            )}
          </form>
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
