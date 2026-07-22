import { useCallback, useEffect, useState } from 'react'
import { storeService } from '../services/storeService'

/**
 * Hook for store list — encapsulates fetch/refresh/error/loading state.
 * Used by StoreList; mirrors useUnits / useCurrencies pattern.
 */
export function useStores() {
  const [stores, setStores] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchStores = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await storeService.getStores()
      setStores(data)
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to load stores'
      setError(typeof message === 'string' ? message : 'Failed to load stores')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchStores()
  }, [fetchStores])

  return { stores, loading, error, refresh: fetchStores }
}

/**
 * Hook to load a single store by code (edit/view pages).
 * Calls GettSC_IMStoreByCodeAsync via storeService.getStoreByCode.
 */
export function useStore(storeCode) {
  const [store, setStore] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!storeCode) return

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await storeService.getStoreByCode(storeCode)
        if (!cancelled) setStore(data)
      } catch (err) {
        if (!cancelled) {
          const message = err.response?.data || err.message || 'Failed to load store'
          setError(typeof message === 'string' ? message : 'Failed to load store')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [storeCode])

  return { store, loading, error }
}
