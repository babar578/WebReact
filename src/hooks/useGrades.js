import { useCallback, useEffect, useState } from 'react'
import { gradeService } from '../services/gradeService'

/**
 * Hook for grade list — encapsulates fetch/refresh/error/loading state.
 * Used by GradeList; mirrors useTypes / useCurrencies pattern.
 */
export function useGrades() {
  const [grades, setGrades] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchGrades = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await gradeService.getGrades()
      setGrades(data)
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to load grades'
      setError(typeof message === 'string' ? message : 'Failed to load grades')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchGrades()
  }, [fetchGrades])

  return { grades, loading, error, refresh: fetchGrades }
}

/**
 * Hook to load a single grade by code (edit/view pages).
 * Calls GettSTI_IMGradeByCodeAsync via gradeService.getGradeByCode.
 */
export function useGrade(gradeCode) {
  const [grade, setGrade] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!gradeCode) return

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await gradeService.getGradeByCode(gradeCode)
        if (!cancelled) setGrade(data)
      } catch (err) {
        if (!cancelled) {
          const message = err.response?.data || err.message || 'Failed to load grade'
          setError(typeof message === 'string' ? message : 'Failed to load grade')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [gradeCode])

  return { grade, loading, error }
}
