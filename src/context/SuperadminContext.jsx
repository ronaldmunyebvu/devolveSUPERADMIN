import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import * as api from '@/db/remote/superadmin.api'

const SuperadminContext = createContext(null)

export function SuperadminProvider({ children }) {
  const [session, setSession] = useState(null)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState(null)

  const adopt = useCallback((result) => {
    setSession(result)
    setError(null)
    return result
  }, [])

  useEffect(() => {
    let cancelled = false
    api
      .session()
      .then((result) => {
        if (!cancelled) setSession(result)
      })
      .catch((cause) => {
        if (!cancelled) setError(cause.message)
      })
      .finally(() => {
        if (!cancelled) setReady(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const result = await api.login(email, password)
    return adopt(result)
  }, [adopt])

  const logout = useCallback(async () => {
    await api.logout().catch(() => {})
    setSession({ authenticated: false })
  }, [])

  const refresh = useCallback(async () => {
    const result = await api.status()
    setSession((current) => (current ? { ...current, ...result } : current))
    return result
  }, [])

  const act = useCallback(
    async (action, values) => {
      const result = await api[action](values)
      setSession((current) => (current ? { ...current, ...result } : current))
      return result
    },
    [],
  )

  const value = useMemo(
    () => ({
      session,
      ready,
      error,
      isAuthenticated: Boolean(session?.authenticated),
      login,
      logout,
      refresh,
      approve: (values) => act('approve', values),
      deactivate: (values) => act('deactivate', values),
      restart: (values) => act('restart', values),
      clearError: () => setError(null),
    }),
    [session, ready, error, login, logout, refresh, act],
  )

  return <SuperadminContext.Provider value={value}>{children}</SuperadminContext.Provider>
}

export function useSuperadmin() {
  const context = useContext(SuperadminContext)
  if (!context) throw new Error('useSuperadmin must be used inside <SuperadminProvider>')
  return context
}
