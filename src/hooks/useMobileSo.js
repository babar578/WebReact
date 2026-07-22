import { useCallback, useEffect, useState } from 'react'
import { getMobileSoService } from '../services/mobileSoService'
import { getApiErrorMessage } from '../utils/apiError'

/**
 * Mobile Sales Order list (aggregated headers).
 * @param {import('../constants/mobileSoRegistry').MobileSoTypeConfig} config
 */
export function useMobileSoList(config) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const service = config ? getMobileSoService(config) : null

  const fetchList = useCallback(async () => {
    if (!service) {
      setOrders([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await service.getHeaders()
      setOrders(data)
    } catch (err) {
      setError(getApiErrorMessage(err, `Failed to load ${config.label} list`))
    } finally {
      setLoading(false)
    }
  }, [service, config?.label])

  useEffect(() => {
    fetchList()
  }, [fetchList])

  return { orders, loading, error, refresh: fetchList }
}

/**
 * Single Mobile Sales Order header + lines.
 * @param {import('../constants/mobileSoRegistry').MobileSoTypeConfig} config
 * @param {string|number|null} soNo
 */
export function useMobileSo(config, soNo) {
  const [header, setHeader] = useState(null)
  const [lines, setLines] = useState([])
  const [loading, setLoading] = useState(Boolean(soNo))
  const [error, setError] = useState(null)
  const service = config ? getMobileSoService(config) : null

  const fetchDoc = useCallback(async () => {
    if (!soNo || !service) {
      setHeader(null)
      setLines([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await service.getBySONo(soNo)
      setHeader(data.header)
      setLines(data.lines)
    } catch (err) {
      setError(getApiErrorMessage(err, `Failed to load ${config.label}`))
    } finally {
      setLoading(false)
    }
  }, [soNo, service, config?.label])

  useEffect(() => {
    fetchDoc()
  }, [fetchDoc])

  return { header, lines, loading, error, refresh: fetchDoc }
}
