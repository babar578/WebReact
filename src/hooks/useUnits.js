import { useCallback, useEffect, useState } from 'react'
import { unitService } from '../services/unitService'

/**
 * Hook for unit list — encapsulates fetch/refresh/error/loading state.
 * Used by UnitList; mirrors useCurrencies pattern.
 */
export function useUnits() {
  const [units, setUnits] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchUnits = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await unitService.getUnits()
      setUnits(data)
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to load units'
      setError(typeof message === 'string' ? message : 'Failed to load units')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUnits()
  }, [fetchUnits])

  return { units, loading, error, refresh: fetchUnits }
}

/**
 * Hook to load a single unit by code (edit/view pages).
 * Calls GettSC_IMUnitByCodeAsync via unitService.getUnitByCode.
 */
export function useUnit(unitCode) {
  const [unit, setUnit] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!unitCode) return

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await unitService.getUnitByCode(unitCode)
        if (!cancelled) setUnit(data)
      } catch (err) {
        if (!cancelled) {
          const message = err.response?.data || err.message || 'Failed to load unit'
          setError(typeof message === 'string' ? message : 'Failed to load unit')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [unitCode])

  return { unit, loading, error }
}
