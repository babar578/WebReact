import { useCallback, useEffect, useState } from 'react'
import { getVoucherService } from '../services/voucherService'
import { getApiErrorMessage } from '../utils/apiError'

/**
 * FY-scoped voucher list for any TTCode (AJV, BPV, BRV, …).
 * @param {import('../constants/voucherRegistry').VoucherTypeConfig} config
 * @param {number} fyCode
 */
export function useVoucherList(config, fyCode) {
  const [vouchers, setVouchers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const service = getVoucherService(config)

  const fetchVouchers = useCallback(async () => {
    if (!fyCode) {
      setVouchers([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await service.getHeaders(fyCode)
      setVouchers(data)
    } catch (err) {
      setError(
        getApiErrorMessage(err, `Failed to load ${config.label} list from GettSTGVrSHAsync`)
      )
    } finally {
      setLoading(false)
    }
  }, [fyCode, service, config.label])

  useEffect(() => {
    fetchVouchers()
  }, [fetchVouchers])

  return { vouchers, loading, error, refresh: fetchVouchers }
}

/**
 * Load single voucher header + lines for edit.
 * @param {import('../constants/voucherRegistry').VoucherTypeConfig} config
 * @param {string|number|null} vrNo
 * @param {number} fyCode
 */
export function useVoucher(config, vrNo, fyCode) {
  const [header, setHeader] = useState(null)
  const [lines, setLines] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const service = getVoucherService(config)

  useEffect(() => {
    if (!vrNo || !fyCode) return

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await service.getByVrNo(vrNo, fyCode)
        if (!cancelled) {
          setHeader(data.header)
          setLines(data.lines)
        }
      } catch (err) {
        if (!cancelled) {
          setError(getApiErrorMessage(err, `Failed to load ${config.label}`))
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [vrNo, fyCode, service, config.label])

  return { header, lines, loading, error }
}
