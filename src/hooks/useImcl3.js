import { useCallback, useEffect, useState } from 'react'
import { imcl3Service } from '../services/imcl3Service'

export function useImcl3List() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await imcl3Service.getAll()
      setRows(data)
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to load Item Level 3'
      setError(typeof message === 'string' ? message : 'Failed to load Item Level 3')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { rows, loading, error, refresh }
}

export function useImcl3(imcl3Code) {
  const [row, setRow] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!imcl3Code) return

    let cancelled = false

    const load = async () => {
      setLoading(true)
      setError(null)
      try {
        const data = await imcl3Service.getByCode(imcl3Code)
        if (!cancelled) setRow(data)
      } catch (err) {
        if (!cancelled) {
          const message = err.response?.data || err.message || 'Failed to load Item Level 3'
          setError(typeof message === 'string' ? message : 'Failed to load Item Level 3')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    load()
    return () => {
      cancelled = true
    }
  }, [imcl3Code])

  return { row, loading, error }
}
