import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { adminLogin as apiLogin, adminLogout as apiLogout, getAdminProfile, getAdminToken, isAdminAuthenticated, setAdminToken } from '../api/admin'

const AdminContext = createContext(null)

export function AdminProvider({ children }) {
  const [admin, setAdmin] = useState(null)
  const [isLoading, setIsLoading] = useState(isAdminAuthenticated())
  const [error, setError] = useState(null)
  const navigate = useNavigate()

  const loadProfile = useCallback(async () => {
    if (!isAdminAuthenticated()) {
      setAdmin(null)
      setIsLoading(false)
      return
    }
    try {
      setIsLoading(true)
      const profile = await getAdminProfile()
      setAdmin(profile?.admin || profile)
      setError(null)
    } catch (err) {
      setAdmin(null)
      setError(err.message)
      setAdminToken('')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  const login = useCallback(
    async (email, password) => {
      setIsLoading(true)
      setError(null)
      try {
        const response = await apiLogin(email, password)
        setAdmin(response.admin)
        return response
      } catch (err) {
        setError(err.message)
        throw err
      } finally {
        setIsLoading(false)
      }
    },
    [],
  )

  const logout = useCallback(async () => {
    try {
      await apiLogout()
    } catch {
      setAdminToken('')
    } finally {
      setAdmin(null)
      setError(null)
      navigate('/admin')
    }
  }, [navigate])

  const value = {
    admin,
    isAuthenticated: Boolean(admin),
    isLoading,
    error,
    token: getAdminToken(),
    login,
    logout,
    reload: loadProfile,
  }

  return <AdminContext.Provider value={value}>{children}</AdminContext.Provider>
}

export function useAdmin() {
  const context = useContext(AdminContext)
  if (!context) throw new Error('useAdmin must be used within AdminProvider')
  return context
}
