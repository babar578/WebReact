import { useCallback, useEffect, useState } from 'react'
import { imcl2Service } from '../services/imcl2Service'

export function useImcl2List() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await imcl2Service.getAll()
      setRows(data)
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to load Item Level 2'
      setError(typeof message === 'string' ? message : 'Failed to load Item Level 2')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { rows, loading, error, refresh }
}

export function useImcl2(imcl2Code) {
  const [row, setRow] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!imcl2Code) return

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await imcl2Service.getByCode(imcl2Code)
        if (!cancelled) setRow(data)
      } catch (err) {
        if (!cancelled) {
          const message = err.response?.data || err.message || 'Failed to load Item Level 2'
          setError(typeof message === 'string' ? message : 'Failed to load Item Level 2')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [imcl2Code])

  return { row, loading, error }
}
