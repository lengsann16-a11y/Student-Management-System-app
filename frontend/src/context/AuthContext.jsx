import { useCallback, useEffect, useMemo, useState } from 'react'
import axios from 'axios'
import api, { TOKEN_STORAGE_KEY } from '../api/axios.js'
import { AuthContext } from './authContext.js'

function responseUser(response) {
  return response.data?.data ?? response.data?.user?.data ?? response.data?.user ?? null
}

function friendlyError(error, fallback) {
  return error.response?.data?.message || error.message || fallback
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(localStorage.getItem(TOKEN_STORAGE_KEY)))
  const [authError, setAuthError] = useState('')

  const clearSession = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY)
    setUser(null)
  }, [])

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY)

    if (!token) {
      return undefined
    }

    const controller = new AbortController()
    let active = true

    api.get('/me', { signal: controller.signal })
      .then((response) => {
        const nextUser = responseUser(response)

        if (!nextUser) {
          throw new Error('The API returned an invalid user profile.')
        }

        if (!active) {
          return
        }

        setUser(nextUser)
        setAuthError('')
      })
      .catch((error) => {
        if (!active || axios.isCancel(error)) {
          return
        }

        if (error.response?.status !== 401) {
          setAuthError(friendlyError(error, 'Could not verify the current session.'))
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
      controller.abort()
    }
  }, [])

  const login = useCallback(async (credentials) => {
    setAuthError('')
    const response = await api.post('/login', {
      ...credentials,
      device_name: 'student-management-spa',
    })
    const token = response.data?.access_token
    const nextUser = responseUser(response)

    if (!token || !nextUser) {
      throw new Error('The API login response did not include a token and user.')
    }

    localStorage.setItem(TOKEN_STORAGE_KEY, token)
    setUser(nextUser)

    return nextUser
  }, [])

  const register = useCallback(async (account) => {
    setAuthError('')
    const response = await api.post('/register', account)
    const token = response.data?.access_token
    const nextUser = responseUser(response)

    if (!token || !nextUser) {
      throw new Error('The API registration response did not include a token and user.')
    }

    localStorage.setItem(TOKEN_STORAGE_KEY, token)
    setUser(nextUser)

    return nextUser
  }, [])

  const logout = useCallback(async () => {
    let logoutError

    try {
      if (localStorage.getItem(TOKEN_STORAGE_KEY)) {
        await api.post('/logout')
      }
    } catch (error) {
      logoutError = error
      setAuthError('Signed out locally, but the API could not revoke the token.')
    } finally {
      clearSession()
    }

    if (logoutError) {
      throw logoutError
    }
  }, [clearSession])

  const value = useMemo(() => ({
    user,
    loading,
    authError,
    login,
    register,
    logout,
    clearAuthError: () => setAuthError(''),
  }), [authError, loading, login, logout, register, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
