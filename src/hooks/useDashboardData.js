import { useCallback, useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useSessionFy } from './useSessionFy'
import { dashboardService } from '../services/dashboardService'
import { getApiErrorMessage } from '../utils/apiError'

/**
 * Shared live dashboard data hook with refresh + soft caching (service TTL).
 */
export function useDashboardData({ auto = true } = {}) {
  const { financialYear, user } = useAuth()
  const { fyCode, fyName } = useSessionFy()
  const shopCode = Number(user?.shopCode ?? user?.ShopCode ?? user?.UShopCode) || 0
  const curCode = Number(user?.curCode ?? user?.CurCode) || 1

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(Boolean(auto))
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState(null)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const load = useCallback(
    async ({ force = false } = {}) => {
      if (!fyCode) {
        setError('Financial year is required')
        setLoading(false)
        return null
      }

      if (force) setRefreshing(true)
      else setLoading(true)
      setError(null)

      try {
        const result = await dashboardService.load({
          fyCode,
          financialYear,
          shopCode,
          curCode,
          force,
        })
        if (mounted.current) setData(result)
        return result
      } catch (err) {
        const message = getApiErrorMessage(err, 'Failed to load dashboard')
        if (mounted.current) setError(message)
        return null
      } finally {
        if (mounted.current) {
          setLoading(false)
          setRefreshing(false)
        }
      }
    },
    [fyCode, financialYear, shopCode, curCode]
  )

  useEffect(() => {
    if (!auto) return
    load({ force: false })
  }, [auto, load])

  return {
    data,
    loading,
    refreshing,
    error,
    fyCode,
    fyName,
    refresh: () => load({ force: true }),
    reload: load,
  }
}
