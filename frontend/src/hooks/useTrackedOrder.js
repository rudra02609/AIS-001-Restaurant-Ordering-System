import { useEffect, useRef, useState } from 'react'
import { fetchTrackedOrder } from '../api/orders'

export const TRACKING_POLL_MS = 3000
const TERMINAL_STATUSES = new Set(['COMPLETED', 'CANCELLED'])

function isRetryable(error) {
  if (!error || !error.status) return true
  return error.status === 429 || error.status >= 500
}

/**
 * Loads the authoritative order state from the tracking API immediately,
 * then refreshes it every few seconds until the order reaches a terminal
 * status. Failed refreshes keep the last known order and retry quietly.
 */
export function useTrackedOrder(token, initialOrder = null) {
  const [order, setOrder] = useState(initialOrder)
  const [error, setError] = useState('')
  const [isLoading, setIsLoading] = useState(Boolean(token) && !initialOrder)
  const [attempt, setAttempt] = useState(0)
  const statusRef = useRef(initialOrder?.status || '')

  useEffect(() => {
    if (!token) return undefined
    statusRef.current = initialOrder?.status || ''
    let cancelled = false
    let timerId = null
    let controller = null
    let inFlight = false

    const clearTimer = () => {
      if (timerId !== null) {
        clearTimeout(timerId)
        timerId = null
      }
    }

    const schedule = () => {
      clearTimer()
      if (cancelled || TERMINAL_STATUSES.has(statusRef.current)) return
      timerId = setTimeout(() => {
        timerId = null
        refresh()
      }, TRACKING_POLL_MS)
    }

    const refresh = async () => {
      if (cancelled || inFlight) return
      inFlight = true
      const current = new AbortController()
      controller = current
      let retryable = true
      try {
        const next = await fetchTrackedOrder(token, { signal: current.signal })
        if (cancelled) return
        statusRef.current = next.status
        setOrder(next)
        setError('')
        setIsLoading(false)
      } catch (refreshError) {
        if (cancelled) return
        retryable = isRetryable(refreshError)
        setError(refreshError?.message || 'Could not refresh order status.')
        setIsLoading(false)
      } finally {
        if (controller === current) controller = null
        inFlight = false
        if (!cancelled && retryable) schedule()
      }
    }

    const handleVisibility = () => {
      if (document.visibilityState !== 'visible') return
      if (TERMINAL_STATUSES.has(statusRef.current)) return
      clearTimer()
      refresh()
    }

    document.addEventListener('visibilitychange', handleVisibility)
    refresh()

    return () => {
      cancelled = true
      clearTimer()
      document.removeEventListener('visibilitychange', handleVisibility)
      controller?.abort()
    }
  }, [token, attempt, initialOrder])

  const retry = () => {
    setError('')
    setIsLoading(true)
    setAttempt((value) => value + 1)
  }

  return { order, error, isLoading, retry }
}
