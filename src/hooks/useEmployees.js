import { useCallback, useEffect, useState } from 'react'
import { employeeService } from '../services/employeeService'

/**
 * Hook for employee list — encapsulates fetch/refresh/error/loading state.
 * Used by EmployeeList; keeps the page component thin (same pattern as useDepartments).
 */
export function useEmployees() {
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchEmployees = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await employeeService.getEmployees()
      setEmployees(data)
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to load employees'
      setError(typeof message === 'string' ? message : 'Failed to load employees')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchEmployees()
  }, [fetchEmployees])

  return { employees, loading, error, refresh: fetchEmployees }
}

/**
 * Hook to load a single employee by code (edit/view pages).
 * Calls GettST_EmpByCodeAsync via employeeService.getEmployeeByCode.
 */
export function useEmployee(empCode) {
  const [employee, setEmployee] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!empCode) return

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await employeeService.getEmployeeByCode(empCode)
        if (!cancelled) setEmployee(data)
      } catch (err) {
        if (!cancelled) {
          const message = err.response?.data || err.message || 'Failed to load employee'
          setError(typeof message === 'string' ? message : 'Failed to load employee')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [empCode])

  return { employee, loading, error }
}
