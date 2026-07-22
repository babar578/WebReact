import { useCallback, useEffect, useState } from 'react'
import { imcl4Service } from '../services/imcl4Service'

export function useImcl4List() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await imcl4Service.getAll()
      setRows(data)
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to load items'
      setError(typeof message === 'string' ? message : 'Failed to load items')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { rows, loading, error, refresh }
}

export function useImcl4(imcl4Code) {
  const [row, setRow] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!imcl4Code) return

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await imcl4Service.getByCode(imcl4Code)
        if (!cancelled) setRow(data)
      } catch (err) {
        if (!cancelled) {
          const message = err.response?.data || err.message || 'Failed to load item'
          setError(typeof message === 'string' ? message : 'Failed to load item')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [imcl4Code])

  return { row, loading, error }
}
