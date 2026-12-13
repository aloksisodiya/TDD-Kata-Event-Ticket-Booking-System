import { useEffect, useMemo, useState } from 'react'
import { api, clearToken, getToken, setToken } from '../api/api.js'
import { AuthContext } from './authContext.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(Boolean(getToken()))

  useEffect(() => {
    let active = true
    const token = getToken()
    const onExpired = () => {
      if (active) {
        setUser(null)
        setLoading(false)
      }
    }

    window.addEventListener('evently-session-expired', onExpired)
    if (token) {
      api.me()
        .then(({ user: currentUser }) => {
          if (active) setUser(currentUser)
        })
        .catch(() => {
          if (active) setUser(null)
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }

    return () => {
      active = false
      window.removeEventListener('evently-session-expired', onExpired)
    }
  }, [])

  const value = useMemo(() => ({
    user,
    loading,
    isAdmin: user?.role === 'admin',
    async login(credentials, remember) {
      const result = await api.login(credentials)
      setToken(result.token, remember)
      setUser(result.user)
      return result.user
    },
    async register(details) {
      const result = await api.register(details)
      setToken(result.token)
      setUser(result.user)
      return result.user
    },
    logout() {
      clearToken()
      setUser(null)
    },
  }), [loading, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
