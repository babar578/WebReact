import { useCallback, useEffect, useState } from 'react'
import { glcl4Service } from '../services/glcl4Service'

export function useGlcl4List() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await glcl4Service.getGlcl4List()
      setRows(data)
    } catch (err) {
      const message = err.response?.data || err.message || 'Load Failed'
      setError(typeof message === 'string' ? message : 'Load Failed')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  return { rows, loading, error, refresh }
}
