import { useCallback, useEffect, useState } from 'react'
import { getPurchaseService } from '../services/purchaseService'
import { getApiErrorMessage } from '../utils/apiError'

/**
 * FY-scoped purchase list for a transaction type.
 * @param {import('../constants/purchaseRegistry').PurchaseTypeConfig} config
 * @param {number} fyCode
 * @param {number} [shopCode]
 */
export function usePurchaseList(config, fyCode, shopCode = 0) {
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const service = getPurchaseService(config)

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
 * Load single purchase header + lines for edit.
 * @param {import('../constants/purchaseRegistry').PurchaseTypeConfig} config
 * @param {string|number|null} spInvNo
 * @param {number} fyCode
 * @param {number} shopCode
 */
export function usePurchase(config, spInvNo, fyCode, shopCode) {
  const [header, setHeader] = useState(null)
  const [lines, setLines] = useState([])
  const [loading, setLoading] = useState(Boolean(spInvNo))
  const [error, setError] = useState(null)
  const service = getPurchaseService(config)

  const fetchPurchase = useCallback(async () => {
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
    fetchPurchase()
  }, [fetchPurchase])

  return { header, lines, loading, error, refresh: fetchPurchase }
}
