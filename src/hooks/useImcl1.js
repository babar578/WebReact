import { useCallback, useEffect, useState } from 'react'
import { imcl1Service } from '../services/imcl1Service'

/** List hook — GET GettSC_IMCL1Async (mirrors useUnits / useCurrencies). */
export function useImcl1List() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await imcl1Service.getAll()
      setRows(data)
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to load Item Level 1'
      setError(typeof message === 'string' ? message : 'Failed to load Item Level 1')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { rows, loading, error, refresh }
}

/** Single-record hook — POST GettSC_IMCL1ByCodeAsync for edit/view routes. */
export function useImcl1(imcl1Code) {
  const [row, setRow] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!imcl1Code) return

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await imcl1Service.getByCode(imcl1Code)
        if (!cancelled) setRow(data)
      } catch (err) {
        if (!cancelled) {
          const message = err.response?.data || err.message || 'Failed to load Item Level 1'
          setError(typeof message === 'string' ? message : 'Failed to load Item Level 1')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [imcl1Code])

  return { row, loading, error }
}
