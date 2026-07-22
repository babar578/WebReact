import { useCallback, useEffect, useState } from 'react'
import { typeService } from '../services/typeService'

/**
 * Hook for type list — encapsulates fetch/refresh/error/loading state.
 * Used by TypeList; mirrors useUnits / useCurrencies pattern.
 */
export function useTypes() {
  const [types, setTypes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchTypes = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await typeService.getTypes()
      setTypes(data)
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to load types'
      setError(typeof message === 'string' ? message : 'Failed to load types')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTypes()
  }, [fetchTypes])

  return { types, loading, error, refresh: fetchTypes }
}

/**
 * Hook to load a single type by code (edit/view pages).
 * Calls GettSC_IMTypeByCodeAsync via typeService.getTypeByCode.
 */
export function useType(typeCode) {
  const [type, setType] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!typeCode) return

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await typeService.getTypeByCode(typeCode)
        if (!cancelled) setType(data)
      } catch (err) {
        if (!cancelled) {
          const message = err.response?.data || err.message || 'Failed to load type'
          setError(typeof message === 'string' ? message : 'Failed to load type')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [typeCode])

  return { type, loading, error }
}
