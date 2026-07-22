import { useEffect, useState } from 'react'
import { ajvLookupService } from '../services/ajvLookupService'
import { purchaseLookupService } from '../services/purchaseLookupService'
import { imcl4Service } from '../services/imcl4Service'
import { getApiErrorMessage } from '../utils/apiError'
import { fetchWithRetry } from '../utils/fetchWithRetry'

function toItemOptions(rows) {
  return (rows || [])
    .filter((r) => {
      const code = Number(r.IMCL4Code ?? r.imcL4Code ?? r.imcl4Code) || 0
      const active = r.IsActive ?? r.isActive ?? true
      return code > 0 && active !== false
    })
    .map((r) => {
      const code = Number(r.IMCL4Code ?? r.imcL4Code ?? r.imcl4Code)
      const name = r.IMCL4Name || r.imcL4Name || r.imcl4Name || ''
      return {
        code,
        name,
        label: `${code} | ${name}`.trim(),
      }
    })
    .sort((a, b) => a.label.localeCompare(b.label))
}

/**
 * Item report lookups — sequential load with retry (same store mapping as purchase module).
 */
export function useItemReportLookups() {
  const [currencies, setCurrencies] = useState([])
  const [stores, setStores] = useState([])
  const [items, setItems] = useState([])
  const [currenciesLoading, setCurrenciesLoading] = useState(true)
  const [storesLoading, setStoresLoading] = useState(true)
  const [itemsLoading, setItemsLoading] = useState(true)
  const [currenciesError, setCurrenciesError] = useState(null)
  const [storesError, setStoresError] = useState(null)
  const [itemsError, setItemsError] = useState(null)

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      setCurrenciesLoading(true)
      setCurrenciesError(null)
      try {
        const rows = await fetchWithRetry(() => ajvLookupService.getCurrencies())
        if (!cancelled) setCurrencies(rows)
      } catch (err) {
        if (!cancelled) {
          setCurrencies([])
          setCurrenciesError(getApiErrorMessage(err, 'Failed to load currencies'))
        }
      } finally {
        if (!cancelled) setCurrenciesLoading(false)
      }

      setStoresLoading(true)
      setStoresError(null)
      try {
        const rows = await fetchWithRetry(() => purchaseLookupService.getStores())
        if (!cancelled) {
          setStores(rows)
          if (!rows.length) {
            setStoresError('No active stores returned from GET /tSC_Stores/GettSC_IMStoreAsync')
          }
        }
      } catch (err) {
        if (!cancelled) {
          setStores([])
          setStoresError(getApiErrorMessage(err, 'Failed to load stores'))
        }
      } finally {
        if (!cancelled) setStoresLoading(false)
      }

      setItemsLoading(true)
      setItemsError(null)
      try {
        const rows = await fetchWithRetry(() => imcl4Service.getAll())
        if (!cancelled) setItems(toItemOptions(rows))
      } catch (err) {
        if (!cancelled) {
          setItems([])
          setItemsError(getApiErrorMessage(err, 'Failed to load items'))
        }
      } finally {
        if (!cancelled) setItemsLoading(false)
      }
    }

    load()

    return () => {
      cancelled = true
    }
  }, [])

  return {
    currencies,
    stores,
    items,
    currenciesLoading,
    storesLoading,
    itemsLoading,
    currenciesError,
    storesError,
    itemsError,
    lookupsLoading: currenciesLoading || storesLoading || itemsLoading,
  }
}
