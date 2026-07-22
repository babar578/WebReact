import { useCallback, useEffect, useState } from 'react'
import { giftPassService } from '../services/giftPassService'
import { getApiErrorMessage } from '../utils/apiError'

/**
 * Gift passes for a sales order (supports multiple).
 * @param {number|string|null} soNo
 */
export function useGiftPassesBySO(soNo) {
  const [passes, setPasses] = useState([])
  const [loading, setLoading] = useState(Boolean(soNo))
  const [error, setError] = useState(null)

  const fetchList = useCallback(async () => {
    if (!soNo) {
      setPasses([])
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await giftPassService.getBySONo(soNo)
      setPasses(data)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load gift passes'))
    } finally {
      setLoading(false)
    }
  }, [soNo])

  useEffect(() => {
    fetchList()
  }, [fetchList])

  return { passes, loading, error, refresh: fetchList }
}

/**
 * Single gift pass by GPNo.
 * @param {number|string|null} gpNo
 */
export function useGiftPass(gpNo) {
  const [giftPass, setGiftPass] = useState(null)
  const [loading, setLoading] = useState(Boolean(gpNo))
  const [error, setError] = useState(null)

  const fetchOne = useCallback(async () => {
    if (!gpNo) {
      setGiftPass(null)
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)
    try {
      const data = await giftPassService.getByGPNo(gpNo)
      setGiftPass(data)
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load gift pass'))
    } finally {
      setLoading(false)
    }
  }, [gpNo])

  useEffect(() => {
    fetchOne()
  }, [fetchOne])

  return { giftPass, loading, error, refresh: fetchOne }
}
