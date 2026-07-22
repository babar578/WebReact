import { useCallback, useEffect, useState } from 'react'
import { getSaleService } from '../services/saleService'
import { getApiErrorMessage } from '../utils/apiError'

/**
 * FY-scoped sale list for a transaction type.
 * @param {import('../constants/saleRegistry').SaleTypeConfig} config
 * @param {number} fyCode
 * @param {number} [shopCode]
 */
export function useSaleList(config, fyCode, shopCode = 0) {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const service = getSaleService(config)

  const fetchList = useCallback(async () => {
    if (!fyCode) {
      setInvoices([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await service.getHeaders(fyCode, shopCode)
      setInvoices(data)
    } catch (err) {
      setError(getApiErrorMessage(err, `Failed to load ${config.label} list`))
    } finally {
      setLoading(false)
    }
  }, [fyCode, shopCode, service, config.label])

  useEffect(() => {
    fetchList()
  }, [fetchList])

  return { invoices, loading, error, refresh: fetchList }
}

/**
 * Load single sale header + lines for edit.
 * @param {import('../constants/saleRegistry').SaleTypeConfig} config
 * @param {string|number|null} spInvNo
 * @param {number} fyCode
 * @param {number} shopCode
 */
export function useSale(config, spInvNo, fyCode, shopCode) {
  const [header, setHeader] = useState(null)
  const [lines, setLines] = useState([])
  const [loading, setLoading] = useState(Boolean(spInvNo))
  const [error, setError] = useState(null)
  const service = getSaleService(config)

  const fetchSale = useCallback(async () => {
    if (!spInvNo || !fyCode) {
      setHeader(null)
      setLines([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await service.getBySpInvNo(spInvNo, fyCode, shopCode)
      setHeader(data.header)
      setLines(data.lines)
    } catch (err) {
      setError(getApiErrorMessage(err, `Failed to load ${config.label}`))
    } finally {
      setLoading(false)
    }
  }, [spInvNo, fyCode, shopCode, service, config.label])

  useEffect(() => {
    fetchSale()
  }, [fetchSale])

  return { header, lines, loading, error, refresh: fetchSale }
}
