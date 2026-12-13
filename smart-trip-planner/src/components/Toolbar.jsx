
const categories = [
  'All',
  'Food',
  'Transit',
  'Sightseeing',
  'Hotel',
  'Entertainment',
]

export default function Toolbar({
  search,
  setSearch,
  category,
  setCategory,
  onAddDay,
  onUndo,
  onRedo,
  canUndo,
  canRedo,
  theme,
  onToggleTheme,
  currency,
  setCurrency,
  activityCount,
}) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-[220px] flex-1">
          <label
            htmlFor="activity-search"
            className="mb-2 block text-sm font-medium text-stone-700"
          >
            Search activities
          </label>

          <input
            id="activity-search"
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by activity name..."
            className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-600"
          />
        </div>

        <div className="w-full sm:w-40">
          <label
            htmlFor="category-filter"
            className="mb-2 block text-sm font-medium text-stone-700"
          >
            Category
          </label>

          <select
            id="category-filter"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-stone-200 bg-white px-4 py-3 text-sm"
          >
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onAddDay}
          className="rounded-xl bg-emerald-800 px-5 py-3 text-sm font-medium text-white hover:bg-emerald-900"
        >
          + Add Day
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p
          className="text-xs text-stone-500"
          aria-live="polite"
        >
          {activityCount} activities in your trip
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40"
          >
            ↶ Undo
          </button>

          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-40"
          >
            ↷ Redo
          </button>

          <select
            aria-label="Display currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs"
          >
            <option value="EGP">L.E.</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </select>

          <button
            type="button"
            onClick={onToggleTheme}
            className="rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs"
          >
            {theme === 'light' ? '🌙 Dark Mode' : '☀ Light Mode'}
          </button>
        </div>
      </div>
    </div>
  )
}
