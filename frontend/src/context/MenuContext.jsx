import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { loadMenu } from '../api/menu'

const MenuContext = createContext(null)

const EMPTY = { categories: [], items: [] }

export function MenuProvider({ children }) {
  const [state, setState] = useState({ status: 'loading', ...EMPTY, error: null })

  const reload = useCallback(async () => {
    setState((prev) => ({ ...prev, status: 'loading', error: null }))
    try {
      const data = await loadMenu()
      setState({ status: 'ready', categories: data.categories, items: data.items, error: null })
    } catch (error) {
      setState({ status: 'error', ...EMPTY, error: error.message })
    }
  }, [])

  useEffect(() => {
    reload()
  }, [reload])

  const value = useMemo(
    () => ({
      status: state.status,
      categories: state.categories,
      items: state.items,
      error: state.error,
      isLoading: state.status === 'loading',
      isError: state.status === 'error',
      isReady: state.status === 'ready',
      isEmpty: state.status === 'ready' && state.items.length === 0,
      reload,
      itemBySlug: (slug) => state.items.find((item) => item.slug === slug) || null,
    }),
    [state, reload],
  )

  return <MenuContext.Provider value={value}>{children}</MenuContext.Provider>
}

export function useMenu() {
  const context = useContext(MenuContext)
  if (!context) throw new Error('useMenu must be used within MenuProvider')
  return context
}
