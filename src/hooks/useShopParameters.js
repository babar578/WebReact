import { useCallback, useEffect, useMemo, useState } from 'react'
import { shopParameterService } from '../services/shopParameterService'
import { getApiErrorMessage } from '../utils/apiError'

/**
 * Hook for shop parameter list — encapsulates fetch/refresh/error/loading.
 *
 * Filtering logic:
 *   getParameters() returns ALL records from GettST_PrmsAsync.
 *   This hook filters client-side: PrmType === prmType (from route config).
 *   Area page → AREA, Zone → ZONE, Sub Channel → SCHN, etc.
 *
 * @param {string} prmType — API prmType from shopParameterTypes config
 */
export function useShopParameters(prmType) {
  const [allParameters, setAllParameters] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchParameters = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await shopParameterService.getParameters()
      setAllParameters(data)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load parameters'))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchParameters()
  }, [fetchParameters])

  const parameters = useMemo(() => {
    if (!prmType) return []
    const type = prmType.toUpperCase()
    return allParameters.filter((row) => String(row.PrmType).toUpperCase() === type)
  }, [allParameters, prmType])

  return { parameters, loading, error, refresh: fetchParameters }
}

/**
 * Hook to load a single shop parameter by code (edit/view pages).
 * @param {string|number|null} prmCode
 * @param {string} [expectedPrmType] — when set, rejects records of other types
 */
export function useShopParameter(prmCode, expectedPrmType) {
  const [parameter, setParameter] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!prmCode) {
      setParameter(null)
      setError(null)
      setLoading(false)
      return
    }

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await shopParameterService.getParameterByCode(prmCode)
        if (cancelled) return

        if (
          expectedPrmType &&
          String(data.PrmType).toUpperCase() !== expectedPrmType.toUpperCase()
        ) {
          setError('Parameter not found for this setup type')
          setParameter(null)
          return
        }

        setParameter(data)
      } catch (err) {
        if (!cancelled) {
          setError(getApiErrorMessage(err, 'Failed to load parameter'))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [prmCode, expectedPrmType])

  return { parameter, loading, error }
}
