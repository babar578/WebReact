import { useCallback, useEffect, useState } from 'react'
import { shopService } from '../services/shopService'

/**
 * Hook for shop list — encapsulates fetch/refresh/error/loading state.
 * Used by ShopList; mirrors useGrades / useCurrencies pattern.
 */
export function useShops() {
  const [shops, setShops] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchShops = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await shopService.getShops()
      setShops(data)
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to load shops'
      setError(typeof message === 'string' ? message : 'Failed to load shops')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchShops()
  }, [fetchShops])

  return { shops, loading, error, refresh: fetchShops }
}

/**
 * Hook to load a single shop by code (edit/view pages).
 * Calls GettST_ShopsByCodeAsync via shopService.getShopByCode.
 */
export function useShop(shopCode) {
  const [shop, setShop] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!shopCode) return

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await shopService.getShopByCode(shopCode)
        if (!cancelled) setShop(data)
      } catch (err) {
        if (!cancelled) {
          const message = err.response?.data || err.message || 'Failed to load shop'
          setError(typeof message === 'string' ? message : 'Failed to load shop')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [shopCode])

  return { shop, loading, error }
}
