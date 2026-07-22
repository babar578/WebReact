import { useCallback, useEffect, useState } from 'react'
import { userService } from '../services/userService'

/**
 * Custom hook for user list data — encapsulates fetch/refresh/error state.
 * Pattern: pages stay thin; hooks own async logic and loading states.
 */
export function useUsers() {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await userService.getAll()
      setUsers(data)
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to load users'
      setError(typeof message === 'string' ? message : 'Failed to load users')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers()
  }, [fetchUsers])

  return { users, loading, error, refresh: fetchUsers }
}

/**
 * Hook to load a single user by username (for edit/detail pages).
 */
export function useUser(username) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!username) return

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await userService.getByUsername(username)
        if (!cancelled) setUser(data)
      } catch (err) {
        if (!cancelled) {
          setError(err.response?.data || err.message || 'User not found')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [username])

  return { user, loading, error }
}
