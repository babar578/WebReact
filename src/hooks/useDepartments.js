import { useCallback, useEffect, useState } from 'react'
import { departmentService } from '../services/departmentService'

/** Hook for department list — fetch, refresh, loading, and error state */
export function useDepartments() {
  const [departments, setDepartments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchDepartments = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await departmentService.getDepartments()
      setDepartments(data)
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to load departments'
      setError(typeof message === 'string' ? message : 'Failed to load departments')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDepartments()
  }, [fetchDepartments])

  return { departments, loading, error, refresh: fetchDepartments }
}

/** Hook to load a single department by code (edit/view pages) */
export function useDepartment(deptCode) {
  const [department, setDepartment] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!deptCode) return

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await departmentService.getDepartmentByCode(deptCode)
        if (!cancelled) setDepartment(data)
      } catch (err) {
        if (!cancelled) {
          const message = err.response?.data || err.message || 'Failed to load departments'
          setError(typeof message === 'string' ? message : 'Failed to load departments')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [deptCode])

  return { department, loading, error }
}
