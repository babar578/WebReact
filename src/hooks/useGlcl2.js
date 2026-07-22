import { useCallback, useEffect, useState } from 'react'
import { glcl2Service } from '../services/glcl2Service'

export function useGlcl2List() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await glcl2Service.getGlcl2List()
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
