import { useCallback, useState } from 'react'
import { getItemReportService } from '../services/itemReportService'
import { getApiErrorMessage } from '../utils/apiError'

/**
 * On-demand inventory report fetch with legacy 2s loading delay.
 * @param {import('../constants/inventoryReportRegistry').InventoryReportTypeConfig} config
 */
export function useItemReport(config) {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [hasRun, setHasRun] = useState(false)
  const service = getItemReportService(config)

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
