import { useCallback, useEffect, useState } from 'react'
import { financialYearService } from '../services/financialYearService'

/**
 * Hook for loading Financial Years on the login page.
 *
 * Reference pattern for future dropdown integrations:
 * - Service owns the API call
 * - Hook owns loading / error / data state
 * - Page only binds UI to hook values
 */
export function useFinancialYears() {
  const [financialYears, setFinancialYears] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchFinancialYears = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const years = await financialYearService.getFinancialYears()
      setFinancialYears(years)
      if (!years.length) {
        setError('No active financial years found. Please contact your administrator.')
      }
    } catch (err) {
      const message =
        err.response?.data || err.message || 'Failed to load financial years'
      setError(typeof message === 'string' ? message : 'Failed to load financial years')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchFinancialYears()
  }, [fetchFinancialYears])

  return { financialYears, loading, error, retry: fetchFinancialYears }
}
