
import {
  useCallback,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from 'react'

import { initialTripState, tripReducer } from './tripReducer'
import { TripContext } from './TripContext'

import {
  loadTrip,
  saveTrip,
  loadPendingActions,
  savePendingActions,
} from '../services/storage'

import { getTrip, saveTripToServer } from '../services/api'
import { trip, days } from '../mocks/demoData'

const defaultTrip = {
  tripName: trip.name,
  destination: trip.destination,
  startDate: trip.startDate,
  endDate: trip.endDate,
  budget: trip.budget,
  currency: trip.currency,
  days,
}

function createSnapshot(state) {
  return {
    ...state,
    deletedActivityIds: [...(state.deletedActivityIds || [])],
    days: state.days.map((day) => ({
      ...day,
      activities: day.activities.map((activity) => ({
        ...activity,
      })),
    })),
    past: [],
    future: [],
  }
}

export function TripProvider({ children }) {
  const [state, reactDispatch] = useReducer(
    tripReducer,
    initialTripState,
  )

  const [isLoading, setIsLoading] = useState(true)
  const [syncStatus, setSyncStatus] = useState('loading')
  const [syncError, setSyncError] = useState('')
  const [conflict, setConflict] = useState(null)

  const hydrated = useRef(false)
  const syncing = useRef(false)
  const paused = useRef(false)

  const latestState = useRef(initialTripState)
  const actionQueue = useRef([])
  const flushQueueRef = useRef(null)

  const serverVersion = useRef(0)
  const lastServerTrip = useRef(null)
  const initialTrip = useRef(defaultTrip)

  // Load local data, pending actions, and server data.
  useEffect(() => {
    if (hydrated.current) return

    hydrated.current = true

    async function initialize() {
      const savedTrip = loadTrip()
      const savedActions = loadPendingActions()

      actionQueue.current = savedActions

      try {
        const serverData = await getTrip()

        serverVersion.current = serverData.version || 0
        lastServerTrip.current = serverData.trip
      } catch {
        // Continue with local data.
      }

      let startingTrip =
        savedTrip || lastServerTrip.current || defaultTrip

      // Replay pending actions if no saved local snapshot exists.
      if (!savedTrip && savedActions.length > 0) {
        for (const action of savedActions) {
          startingTrip = tripReducer(startingTrip, action)
        }

        saveTrip(startingTrip)
      }

      initialTrip.current = startingTrip
      latestState.current = startingTrip

      reactDispatch({
        type: 'LOAD_TRIP',
        payload: startingTrip,
      })

      setIsLoading(false)

      setSyncStatus(
        navigator.onLine
          ? savedActions.length > 0
            ? 'syncing'
            : 'saved'
          : 'offline',
      )
    }

    initialize()
  }, [])

  // Send pending changes to the server.
  const flushQueue = useCallback(async () => {
    if (
      syncing.current ||
      paused.current ||
      !actionQueue.current.length ||
      !navigator.onLine ||
      conflict
    ) {
      return
    }

    syncing.current = true

    const sentActions = [...actionQueue.current]
    const snapshot = createSnapshot(latestState.current)

    setSyncStatus('syncing')
    setSyncError('')

    let shouldContinue = false

    try {
      const result = await saveTripToServer(
        snapshot,
        serverVersion.current,
      )

      serverVersion.current = result.version
      lastServerTrip.current = result.trip || snapshot

      // Remove only actions included in this request.
      actionQueue.current = actionQueue.current.filter(
        (action) => !sentActions.includes(action),
      )

      savePendingActions(actionQueue.current)

      setSyncStatus(
        actionQueue.current.length > 0 ? 'syncing' : 'saved',
      )

      shouldContinue = actionQueue.current.length > 0
    } catch (error) {
      if (!navigator.onLine) {
        setSyncStatus('offline')
      } else if (error.status === 409) {
        serverVersion.current =
          error.data?.version ?? serverVersion.current

        setConflict({
          localTrip: snapshot,
          serverTrip:
            error.data?.trip || lastServerTrip.current,
          serverVersion: serverVersion.current,
          actions: [...actionQueue.current],
        })

        setSyncStatus('conflict')
      } else if (error.status === 500) {
        // Reject the first failed action.
        actionQueue.current.shift()

        savePendingActions(actionQueue.current)

        // Restore the last confirmed server state.
        let restoredTrip =
          lastServerTrip.current || initialTrip.current

        // Replay the remaining actions.
        for (const action of actionQueue.current) {
          restoredTrip = tripReducer(restoredTrip, action)
        }

        latestState.current = restoredTrip

        reactDispatch({
          type: 'LOAD_TRIP',
          payload: restoredTrip,
        })

        saveTrip(restoredTrip)

        paused.current = true

        setSyncError(
          'A change failed and was rolled back. Other changes were preserved.',
        )

        setSyncStatus('error')
      } else {
        paused.current = true

        setSyncError(
          error.message || 'Could not save changes',
        )

        setSyncStatus('error')
      }
    } finally {
      syncing.current = false

      if (shouldContinue) {
        window.setTimeout(() => {
          flushQueueRef.current?.()
        }, 0)
      }
    }
  }, [conflict])

  // Keep the latest synchronization function.
  useEffect(() => {
    flushQueueRef.current = flushQueue
  }, [flushQueue])

  // Save local data and pending actions.
  useEffect(() => {
    if (isLoading) return

    latestState.current = state

    saveTrip(state)
    savePendingActions(actionQueue.current)

    if (
      !actionQueue.current.length ||
      !navigator.onLine ||
      paused.current ||
      conflict
    ) {
      return
    }

    const timeoutId = window.setTimeout(() => {
      flushQueueRef.current?.()
    }, 0)

    return () => {
      window.clearTimeout(timeoutId)
    }
  }, [state, isLoading, conflict])

  // Handle online and offline events.
  useEffect(() => {
    function handleOnline() {
      paused.current = false
      flushQueueRef.current?.()
    }

    function handleOffline() {
      setSyncStatus('offline')
    }

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    const interval = window.setInterval(() => {
      if (navigator.onLine) {
        paused.current = false
        flushQueueRef.current?.()
      }
    }, 30000)

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      window.clearInterval(interval)
    }
  }, [])

  // Resolve server conflicts.
  const resolveConflict = useCallback(
    async (choice) => {
      if (!conflict || syncing.current) return

      if (choice === 'server') {
        const serverTrip =
          conflict.serverTrip ||
          lastServerTrip.current ||
          initialTrip.current

        // Preserve changes made after the conflict appeared.
        const laterActions = actionQueue.current.filter(
          (action) => !conflict.actions.includes(action),
        )

        let restoredTrip = serverTrip

        for (const action of laterActions) {
          restoredTrip = tripReducer(restoredTrip, action)
        }

        actionQueue.current = laterActions
        savePendingActions(actionQueue.current)

        serverVersion.current = conflict.serverVersion
        lastServerTrip.current = serverTrip
        latestState.current = restoredTrip

        reactDispatch({
          type: 'LOAD_TRIP',
          payload: restoredTrip,
        })

        saveTrip(restoredTrip)

        setConflict(null)
        setSyncError('')
        setSyncStatus('saved')

        return
      }

      if (choice === 'local') {
        syncing.current = true

        const resolvingActions = [...actionQueue.current]
        const localTrip = createSnapshot(latestState.current)

        setSyncStatus('syncing')

        try {
          const result = await saveTripToServer(
            localTrip,
            conflict.serverVersion,
          )

          serverVersion.current = result.version
          lastServerTrip.current = result.trip || localTrip

          // Keep any new actions added during the request.
          actionQueue.current = actionQueue.current.filter(
            (action) => !resolvingActions.includes(action),
          )

          savePendingActions(actionQueue.current)

          setConflict(null)
          setSyncError('')
          setSyncStatus(
            actionQueue.current.length > 0 ? 'syncing' : 'saved',
          )

          saveTrip(localTrip)
        } catch (error) {
          if (error.status === 409) {
            serverVersion.current =
              error.data?.version ?? serverVersion.current

            setConflict({
              localTrip: createSnapshot(latestState.current),
              serverTrip: error.data?.trip,
              serverVersion: serverVersion.current,
              actions: [...actionQueue.current],
            })

            setSyncStatus('conflict')
          } else {
            setSyncError(
              error.message || 'Conflict resolution failed',
            )

            setSyncStatus('error')
          }
        } finally {
          syncing.current = false

          if (
            !conflict &&
            actionQueue.current.length > 0
          ) {
            flushQueueRef.current?.()
          }
        }
      }
    },
    [conflict],
  )

  // Retry synchronization after an error.
  const retrySync = useCallback(() => {
    paused.current = false
    setSyncError('')
    flushQueueRef.current?.()
  }, [])

  // Public dispatch.
  const dispatch = useCallback((action) => {
    if (action.type !== 'LOAD_TRIP') {
      actionQueue.current.push(action)
      savePendingActions(actionQueue.current)
    }

    reactDispatch(action)
  }, [])

  const value = useMemo(
    () => ({
      state,
      dispatch,
      isLoading,
      syncStatus,
      syncError,
      conflict,
      resolveConflict,
      retrySync,
    }),
    [
      state,
      dispatch,
      isLoading,
      syncStatus,
      syncError,
      conflict,
      resolveConflict,
      retrySync,
    ],
  )

  return (
    <TripContext.Provider value={value}>
      {children}
    </TripContext.Provider>
  )
}
