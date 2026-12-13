
import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react'

import { createSeedTrip } from './utils/seedData'
import Header from './components/Header'
import Toolbar from './components/Toolbar'
import ItineraryBoard from './components/ItineraryBoard'
import InlineEditor from './components/InlineEditor'
import ConfirmDialog from './components/ConfirmDialog'
import Toast from './components/Toast'

import ErrorBoundary from './components/ErrorBoundary'

const ActivityDetailModal = lazy(
  () => import('./components/ActivityDetailModal'),
)

const ConflictModal = lazy(
  () => import('./components/ConflictModal'),
)

import { useTrip } from './context/TripContext'
import { getTripTotals } from './utils/helpers'
import './App.css'

const categories = [
  'All',
  'Food',
  'Transit',
  'Sightseeing',
  'Hotel',
  'Entertainment',
]

function getInitialFilters() {
  const params = new URLSearchParams(window.location.search)
  const tag = params.get('tag')

  return {
    search: params.get('q') || '',
    category: categories.includes(tag) ? tag : 'All',
  }
}

function getPreference(key, fallback) {
  try {
    return localStorage.getItem(key) || fallback
  } catch {
    return fallback
  }
}

function AppContent() {
  const {
    state,
    dispatch,
    isLoading,
    syncStatus,
    syncError,
    conflict,
    resolveConflict,
  } = useTrip()

  const [search, setSearch] = useState(
    () => getInitialFilters().search,
  )

  const [category, setCategory] = useState(
    () => getInitialFilters().category,
  )

  const [theme, setTheme] = useState(
    () => getPreference('trip-theme', 'light'),
  )

  const [currency, setCurrency] = useState(
    () => getPreference('trip-currency', 'EGP'),
  )

  const [dayEditor, setDayEditor] = useState(null)
  const [activityEditor, setActivityEditor] = useState(null)
  const [confirmData, setConfirmData] = useState(null)
  const [toast, setToast] = useState('')

  const trip = useMemo(
    () => ({
      name: state.tripName,
      destination: state.destination,
      startDate: state.startDate,
      endDate: state.endDate,
      budget: state.budget,
    }),
    [
      state.tripName,
      state.destination,
      state.startDate,
      state.endDate,
      state.budget,
    ],
  )

  const tripTotals = useMemo(
    () => getTripTotals(state.days),
    [state.days],
  )

  const activeDays = useMemo(
    () => state.days.filter((day) => !day.archived),
    [state.days],
  )

  // Keep search and category in the URL.
  useEffect(() => {
    const params = new URLSearchParams(window.location.search)

    if (search.trim()) {
      params.set('q', search.trim())
    } else {
      params.delete('q')
    }

    if (category !== 'All') {
      params.set('tag', category)
    } else {
      params.delete('tag')
    }

    const query = params.toString()

    const newUrl =
      window.location.pathname +
      (query ? `?${query}` : '') +
      window.location.hash

    window.history.replaceState({}, '', newUrl)
  }, [search, category])

  // Read filters when browser history changes.
  useEffect(() => {
    function handlePopState() {
      const filters = getInitialFilters()

      setSearch(filters.search)
      setCategory(filters.category)
    }

    window.addEventListener('popstate', handlePopState)

    return () => {
      window.removeEventListener('popstate', handlePopState)
    }
  }, [])

  // Save theme preference.
  useEffect(() => {
    try {
      localStorage.setItem('trip-theme', theme)
    } catch {
      console.error('Could not save theme preference')
    }
  }, [theme])

  // Save currency preference.
  useEffect(() => {
    try {
      localStorage.setItem('trip-currency', currency)
    } catch {
      console.error('Could not save currency preference')
    }
  }, [currency])

  // Apply the selected theme.
  useEffect(() => {
    document.documentElement.dataset.theme = theme

    return () => {
      delete document.documentElement.dataset.theme
    }
  }, [theme])

  // Undo last action.
  const handleUndo = useCallback(() => {
    if (!state.past.length) return

    dispatch({ type: 'UNDO' })
    setToast('Last action undone')
  }, [state.past.length, dispatch])

  // Redo last action.
  const handleRedo = useCallback(() => {
    if (!state.future.length) return

    dispatch({ type: 'REDO' })
    setToast('Action restored')
  }, [state.future.length, dispatch])

  // Add an activity to the first available day.
  const handleQuickAdd = useCallback(() => {
    const firstDay = activeDays[0]

    if (!firstDay) {
      setDayEditor({ mode: 'add' })
      setToast('Add a day before adding activities')
      return
    }

    setActivityEditor({
      dayId: firstDay.id,
      activity: null,
    })
  }, [activeDays])

  // Global keyboard shortcuts.
  useEffect(() => {
    function handleKeyDown(event) {
      const target = event.target

      const isTyping =
        target instanceof HTMLElement &&
        (
          target.isContentEditable ||
          target.matches(
            'input, textarea, select, [role="textbox"]',
          )
        )

      if (isTyping) return

      const modifier = event.ctrlKey || event.metaKey

      if (!modifier) return

      const key = event.key.toLowerCase()

      if (key === 'z' && !event.shiftKey) {
        event.preventDefault()
        handleUndo()
      } else if (
        key === 'y' ||
        (key === 'z' && event.shiftKey)
      ) {
        event.preventDefault()
        handleRedo()
      } else if (key === 'n') {
        event.preventDefault()
        handleQuickAdd()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [handleUndo, handleRedo, handleQuickAdd])

  function handleBudgetChange(budget) {
    dispatch({
      type: 'SET_BUDGET',
      payload: { budget },
    })

    setToast('Trip budget updated successfully')
  }

  function handleSaveDay(data) {
    if (dayEditor.mode === 'add') {
      dispatch({
        type: 'ADD_DAY',
        payload: data,
      })

      setToast('Day added successfully')
    } else {
      dispatch({
        type: 'RENAME_DAY',
        payload: {
          dayId: dayEditor.day.id,
          title: data.title,
        },
      })

      setToast('Day renamed successfully')
    }

    setDayEditor(null)
  }

  function handleSeedData() {
    const confirmed = window.confirm(
      'This will replace your current itinerary with 540 test activities. Continue?',
    )

    if (!confirmed) return

    const seededTrip = createSeedTrip(state)

    dispatch({
      type: 'LOAD_TRIP',
      payload: seededTrip,
    })

    setToast('540 test activities generated successfully')
  }

  // Save or update an activity.
  function handleSaveActivity(form) {
    if (activityEditor.activity) {
      dispatch({
        type: 'UPDATE_ACTIVITY',
        payload: {
          dayId: activityEditor.dayId,
          activityId: activityEditor.activity.id,
          updates: form,
        },
      })

      setToast('Activity updated successfully')
    } else {
      dispatch({
        type: 'ADD_ACTIVITY',
        payload: {
          dayId: activityEditor.dayId,
          activity: form,
        },
      })

      setToast('Activity added successfully')
    }

    setActivityEditor(null)
  }

  // Archive a day after confirmation.
  function handleArchiveDay(day) {
    setConfirmData({
      title: 'Archive Day',
      message: `Are you sure you want to archive "${day.title}"?`,
      action: () => {
        dispatch({
          type: 'ARCHIVE_DAY',
          payload: { dayId: day.id },
        })

        setToast('Day archived successfully')
      },
    })
  }

  // Delete an activity after confirmation.
  function handleDeleteActivity(dayId, activity) {
    setConfirmData({
      title: 'Delete Activity',
      message: `Are you sure you want to delete "${activity.title}"?`,
      action: () => {
        dispatch({
          type: 'DELETE_ACTIVITY',
          payload: {
            dayId,
            activityId: activity.id,
          },
        })

        setToast('Activity deleted successfully')
      },
    })
  }

  // Move an activity between days or reorder it.
  function handleMoveActivity(
    sourceDayId,
    targetDayId,
    activityId,
    targetIndex,
  ) {
    dispatch({
      type: 'MOVE_ACTIVITY',
      payload: {
        sourceDayId,
        targetDayId,
        activityId,
        targetIndex,
      },
    })

    setToast(
      sourceDayId === targetDayId
        ? 'Activity reordered'
        : 'Activity moved successfully',
    )
  }

  if (isLoading) {
    return (
      <div className="min-h-screen animate-pulse bg-[#faf9f6] p-10">
        <div className="h-12 max-w-md rounded-xl bg-stone-200" />
        <div className="mt-10 h-40 rounded-2xl bg-stone-200" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#faf9f6] text-stone-900">
      <aside className="hidden w-64 shrink-0 flex-col bg-[#183d35] p-6 text-white lg:fixed lg:inset-y-0 lg:flex">
        <div className="text-xl font-bold tracking-tight">
          <span className="text-emerald-300">✳</span> Waypoint
        </div>

        <p className="mt-2 text-xs text-emerald-100/60">
          YOUR TRAVEL PLANNER
        </p>

        <div className="mt-12">
          <p className="mb-3 text-xs uppercase tracking-widest text-emerald-100/50">
            Workspace
          </p>

          <div className="rounded-xl bg-white/10 px-4 py-3 text-sm font-medium">
            ◈ My Itinerary
          </div>
        </div>

        <div className="mt-auto rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="text-sm font-medium">Planning a trip?</p>

          <p className="mt-2 text-xs leading-5 text-emerald-100/60">
            Keep your activities, schedule and budget organized in one place.
          </p>
        </div>
      </aside>

      <main className="mx-auto max-w-[1600px] p-5 sm:p-8 lg:ml-64 lg:p-10">
        <Header
          trip={trip}
          days={state.days}
          currency={currency}
          onBudgetChange={handleBudgetChange}
        />

        {/* Sync Status */}
        <div
          className="mt-4 flex items-center gap-2 text-sm"
          role="status"
          aria-live="polite"
        >
          <span
            className={`h-2.5 w-2.5 rounded-full ${syncStatus === 'saved'
              ? 'bg-green-500'
              : syncStatus === 'syncing'
                ? 'bg-blue-500'
                : syncStatus === 'offline'
                  ? 'bg-yellow-500'
                  : syncStatus === 'error'
                    ? 'bg-red-500'
                    : syncStatus === 'conflict'
                      ? 'bg-amber-500'
                      : 'bg-stone-400'
              }`}
          />

          <span className="text-stone-600">
            {syncStatus === 'saved' && 'All changes saved'}
            {syncStatus === 'syncing' && 'Saving changes...'}
            {syncStatus === 'offline' && 'You are offline'}
            {syncStatus === 'error' && 'Sync failed'}
            {syncStatus === 'conflict' && 'Sync conflict detected'}
            {syncStatus === 'loading' && 'Loading trip...'}
          </span>
        </div>

        {syncError && (
          <p role="alert" className="mt-2 text-sm text-red-600">
            {syncError}
          </p>
        )}

        <section className="mt-10">
          <div className="mb-7">
            <p className="text-sm font-medium text-emerald-700">
              YOUR JOURNEY
            </p>

            <h2 className="mt-2 text-2xl font-bold text-stone-900">
              Plan your itinerary
            </h2>

            <p className="mt-2 text-sm text-stone-500">
              Organize your activities and make every day count.
            </p>
          </div>

          <Toolbar
            search={search}
            setSearch={setSearch}
            category={category}
            setCategory={setCategory}
            onAddDay={() => setDayEditor({ mode: 'add' })}
            onUndo={handleUndo}
            onRedo={handleRedo}
            canUndo={state.past.length > 0}
            canRedo={state.future.length > 0}
            theme={theme}
            onToggleTheme={() =>
              setTheme((current) =>
                current === 'light' ? 'dark' : 'light',
              )
            }
            currency={currency}
            setCurrency={setCurrency}
            activityCount={tripTotals.activityCount}
          />
        </section>


        {import.meta.env.DEV && (
          <button
            type="button"
            onClick={handleSeedData}
            className="mt-4 rounded-lg border border-amber-500 px-4 py-2 text-sm text-amber-800"
          >
            Generate 540 Test Activities
          </button>
        )}


        <section className="mt-8">
          <ItineraryBoard
            days={activeDays}
            search={search}
            category={category}
            currency={currency}
            availableDays={activeDays}
            onMoveActivity={handleMoveActivity}
            onAddActivity={(dayId) =>
              setActivityEditor({ dayId, activity: null })
            }
            onEditActivity={(dayId, activity) =>
              setActivityEditor({ dayId, activity })
            }
            onDeleteActivity={handleDeleteActivity}
            onRenameDay={(day) =>
              setDayEditor({ mode: 'rename', day })
            }
            onArchiveDay={handleArchiveDay}
          />
        </section>
      </main>

      {dayEditor && (
        <InlineEditor
          key={dayEditor.day?.id || 'new-day'}
          title={dayEditor.mode === 'add' ? 'Add New Day' : 'Rename Day'}
          initialValue={dayEditor.day?.title || ''}
          initialDate={dayEditor.day?.date || ''}
          showDate={dayEditor.mode === 'add'}
          onSave={handleSaveDay}
          onClose={() => setDayEditor(null)}
        />
      )}

      {activityEditor && (
        <Suspense
          fallback={
            <div role="status" className="p-6 text-center">
              Loading activity editor...
            </div>
          }
        >
          <ActivityDetailModal
            key={activityEditor.activity?.id || 'new-activity'}
            activity={activityEditor.activity}
            onSave={handleSaveActivity}
            onClose={() => setActivityEditor(null)}
          />
        </Suspense>
      )}

      {confirmData && (
        <ConfirmDialog
          title={confirmData.title}
          message={confirmData.message}
          onConfirm={() => {
            confirmData.action()
            setConfirmData(null)
          }}
          onCancel={() => setConfirmData(null)}
        />
      )}

      {conflict && (
        <Suspense
          fallback={
            <div role="status" className="p-6 text-center">
              Loading conflict resolver...
            </div>
          }
        >
          <ConflictModal
            conflict={conflict}
            onResolve={resolveConflict}
          />
        </Suspense>
      )}


      {conflict && (
        <Suspense
          fallback={
            <div role="status" className="p-6 text-center">
              Loading conflict resolver...
            </div>
          }
        >
          <ConflictModal
            conflict={conflict}
            onResolve={resolveConflict}
          />
        </Suspense>
      )}

      <Toast
        message={toast}
        onClose={() => setToast('')}
      />
    </div>
  )
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  )
}
