import { useCallback, useEffect, useState } from 'react'
import { currencyService } from '../services/currencyService'

/**
 * Hook for currency list — encapsulates fetch/refresh/error/loading state.
 * Used by CurrencyList; keeps the page component thin.
 */
export function useCurrencies() {
  const [currencies, setCurrencies] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchCurrencies = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await currencyService.getCurrencies()
      setCurrencies(data)
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to load currencies'
      setError(typeof message === 'string' ? message : 'Failed to load currencies')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchCurrencies()
  }, [fetchCurrencies])

  return { currencies, loading, error, refresh: fetchCurrencies }
}

/**
 * Hook to load a single currency by code (edit/view pages).
 */
export function useCurrency(curCode) {
  const [currency, setCurrency] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!curCode) return

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await currencyService.getCurrencyByCode(curCode)
        if (!cancelled) setCurrency(data)
      } catch (err) {
        if (!cancelled) {
          const message = err.response?.data || err.message || 'Failed to load currency'
          setError(typeof message === 'string' ? message : 'Failed to load currency')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [curCode])

  return { currency, loading, error }
}
