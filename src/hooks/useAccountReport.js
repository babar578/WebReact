import { useCallback, useState } from 'react'
import { getComReportService } from '../services/comReportService'
import { getApiErrorMessage } from '../utils/apiError'

/**
 * On-demand GL report fetch — runs when user clicks Run Report.
 * @param {import('../constants/reportRegistry').ReportTypeConfig} config
 */
export function useAccountReport(config) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [hasRun, setHasRun] = useState(false)
  const service = getComReportService(config)

  const runReport = useCallback(
    async (criteria) => {
      setLoading(true)
      setError(null)
      setHasRun(true)
      try {
        const data = await service.getReport(criteria)
        setRows(data)
        return data
      } catch (err) {
        const message = getApiErrorMessage(err, `Failed to load ${config.label}`)
        setError(message)
        setRows([])
        throw err
      } finally {
        setLoading(false)
      }
    },
    [service, config.label]
  )

  const reset = useCallback(() => {
    setRows([])
    setError(null)
    setHasRun(false)
  }, [])

  return { rows, loading, error, hasRun, runReport, reset }
}
