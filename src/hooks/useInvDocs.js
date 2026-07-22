import { useCallback, useEffect, useState } from 'react'
import { getInventoryDocsService } from '../services/inventoryDocsService'
import { getApiErrorMessage } from '../utils/apiError'

/**
 * FY-scoped inventory document list for a transaction type.
 * @param {import('../constants/inventoryStoreRegistry').InventoryStoreTypeConfig} config
 * @param {number} fyCode
 */
export function useInvDocList(config, fyCode) {
  const [documents, setDocuments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const service = config ? getInventoryDocsService(config) : null

  const fetchList = useCallback(async () => {
    if (!fyCode || !service) {
      setDocuments([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await service.getHeaders(fyCode)
      setDocuments(data)
    } catch (err) {
      setError(getApiErrorMessage(err, `Failed to load ${config.label} list`))
    } finally {
      setLoading(false)
    }
  }, [fyCode, service, config?.label])

  useEffect(() => {
    fetchList()
  }, [fetchList])

  return { documents, loading, error, refresh: fetchList }
}

/**
 * Load single inventory document header + lines for edit.
 * @param {import('../constants/inventoryStoreRegistry').InventoryStoreTypeConfig} config
 * @param {string|number|null} invDocNo
 * @param {number} fyCode
 */
export function useInvDoc(config, invDocNo, fyCode) {
  const [header, setHeader] = useState(null)
  const [lines, setLines] = useState([])
  const [loading, setLoading] = useState(Boolean(invDocNo))
  const [error, setError] = useState(null)
  const service = config ? getInventoryDocsService(config) : null

  const fetchDoc = useCallback(async () => {
    if (!invDocNo || !fyCode || !service) {
      setHeader(null)
      setLines([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await service.getByInvDocNo(invDocNo, fyCode)
      setHeader(data.header)
      setLines(data.lines)
    } catch (err) {
      setError(getApiErrorMessage(err, `Failed to load ${config.label}`))
    } finally {
      setLoading(false)
    }
  }, [invDocNo, fyCode, service, config?.label])

  useEffect(() => {
    fetchDoc()
  }, [fetchDoc])

  return { header, lines, loading, error, refresh: fetchDoc }
}
