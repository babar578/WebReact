import { useCallback, useEffect, useState } from 'react'
import { taxService } from '../services/taxService'

/**
 * Hook for tax list — encapsulates fetch/refresh/error/loading state.
 * Used by TaxList; mirrors useGrades / useCurrencies pattern.
 */
export function useTaxes() {
  const [taxes, setTaxes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchTaxes = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await taxService.getTaxes()
      setTaxes(data)
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to load taxes'
      setError(typeof message === 'string' ? message : 'Failed to load taxes')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTaxes()
  }, [fetchTaxes])

  return { taxes, loading, error, refresh: fetchTaxes }
}

/**
 * Hook to load a single tax by code (edit/view pages).
 * Calls GettSTI_TaxesByCodeAsync via taxService.getTaxByCode.
 */
export function useTax(taxCode) {
  const [tax, setTax] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!taxCode) return

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await taxService.getTaxByCode(taxCode)
        if (!cancelled) setTax(data)
      } catch (err) {
        if (!cancelled) {
          const message = err.response?.data || err.message || 'Failed to load tax'
          setError(typeof message === 'string' ? message : 'Failed to load tax')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [taxCode])

  return { tax, loading, error }
}
