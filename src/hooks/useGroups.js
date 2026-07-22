import { useCallback, useEffect, useState } from 'react'
import { groupService } from '../services/groupService'

/**
 * Hook for group list — encapsulates fetch/refresh/error/loading state.
 * Used by GroupList; mirrors useTypes / useUnits pattern.
 */
export function useGroups() {
  const [groups, setGroups] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchGroups = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await groupService.getGroups()
      setGroups(data)
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to load groups'
      setError(typeof message === 'string' ? message : 'Failed to load groups')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchGroups()
  }, [fetchGroups])

  return { groups, loading, error, refresh: fetchGroups }
}

/**
 * Hook to load a single group by code (edit/view pages).
 * Calls GettSC_IMGroupByCodeAsync via groupService.getGroupByCode.
 */
export function useGroup(groupCode) {
  const [group, setGroup] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!groupCode) return

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await groupService.getGroupByCode(groupCode)
        if (!cancelled) setGroup(data)
      } catch (err) {
        if (!cancelled) {
          const message = err.response?.data || err.message || 'Failed to load group'
          setError(typeof message === 'string' ? message : 'Failed to load group')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [groupCode])

  return { group, loading, error }
}
