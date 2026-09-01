import { createContext, useContext, useEffect, useState } from 'react'
import { login as loginRequest, register as registerRequest } from '../api/auth'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('user')
    return stored ? JSON.parse(stored) : null
  })
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (user) {
      localStorage.setItem('user', JSON.stringify(user))
    } else {
      localStorage.removeItem('user')
    }
  }, [user])

  async function login(credentials) {
    setLoading(true)
    setError(null)
    try {
      const data = await loginRequest(credentials)
      localStorage.setItem('access_token', data.access_token)
      setUser(data.user)
      return true
    } catch (err) {
      setError(err.response?.data?.message || 'Could not sign you in. Check your details and try again.')
      return false
    } finally {
      setLoading(false)
    }
  }

  async function register(details) {
    setLoading(true)
    setError(null)
    try {
      const data = await registerRequest(details)
      localStorage.setItem('access_token', data.access_token)
      setUser(data.user)
      return true
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create your account. Try again.')
      return false
    } finally {
      setLoading(false)
    }
  }

  function logout() {
    localStorage.removeItem('access_token')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, error, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
