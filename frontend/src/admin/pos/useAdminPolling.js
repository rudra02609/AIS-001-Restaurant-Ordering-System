import { useCallback, useEffect, useRef, useState } from 'react'

export function useAdminPolling(loader, { interval = 4000, enabled = true, reloadKey = '' } = {}) {
  const [data, setData] = useState(null)
  const [isLoading, setIsLoading] = useState(Boolean(enabled))
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [error, setError] = useState('')
  const loaderRef = useRef(loader)
  const mountedRef = useRef(false)
  const inFlightRef = useRef(false)
  const pendingRef = useRef(null)
  const requestRef = useRef(0)
  const executeRef = useRef(null)

  useEffect(() => {
    loaderRef.current = loader
  }, [loader])

  const execute = useCallback(async (silent = false) => {
    if (inFlightRef.current) {
      const pending = pendingRef.current
      pendingRef.current = { silent: pending ? pending.silent && silent : silent }
      return
    }
    inFlightRef.current = true
    const requestId = requestRef.current + 1
    requestRef.current = requestId
    if (silent) setIsRefreshing(true)
    else setIsLoading(true)
    try {
      const result = await loaderRef.current()
      if (!mountedRef.current || requestId !== requestRef.current) return
      setData(result)
      setError('')
    } catch (err) {
      if (!mountedRef.current || requestId !== requestRef.current) return
      setError(err.message || 'Unable to load data.')
    } finally {
      if (mountedRef.current && requestId === requestRef.current) {
        setIsLoading(false)
        setIsRefreshing(false)
      }
      inFlightRef.current = false
      if (pendingRef.current && mountedRef.current) {
        const pending = pendingRef.current
        pendingRef.current = null
        executeRef.current?.(pending.silent)
      }
    }
  }, [])

  useEffect(() => {
    executeRef.current = execute
  }, [execute])

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
      pendingRef.current = null
      requestRef.current += 1
    }
  }, [])

  useEffect(() => {
    if (!enabled) return undefined
    const initial = setTimeout(() => execute(false), 0)
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') execute(true)
    }, interval)
    const onVisible = () => {
      if (document.visibilityState === 'visible') execute(true)
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearTimeout(initial)
      clearInterval(timer)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [enabled, interval, execute, reloadKey])

  const refresh = useCallback(() => execute(true), [execute])
  const reload = useCallback(() => execute(false), [execute])

  return { data, setData, isLoading, isRefreshing, error, setError, refresh, reload }
}
