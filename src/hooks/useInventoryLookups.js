import { useCallback, useEffect, useRef, useState } from 'react'
import { inventoryLookupsService } from '../services/inventoryLookupsService'
import { getApiErrorMessage } from '../utils/apiError'

function parseLookupError(errors, prefix) {
  const match = errors?.find((e) => e.startsWith(`${prefix}:`))
  return match ? match.replace(new RegExp(`^${prefix}:\\s*`), '') : null
}

/**
 * Core lookups for inventory store forms.
 */
export function useInventoryLookups() {
  const [currencies, setCurrencies] = useState([])
  const [departments, setDepartments] = useState([])
  const [employees, setEmployees] = useState([])
  const [shops, setShops] = useState([])
  const [stores, setStores] = useState([])
  const [grades, setGrades] = useState([])
  const [items, setItems] = useState([])

  const [loading, setLoading] = useState(true)
  const [itemsLoading, setItemsLoading] = useState(false)
  const [currencyError, setCurrencyError] = useState(null)
  const [storesError, setStoresError] = useState(null)
  const [itemsError, setItemsError] = useState(null)

  const coreLoadedRef = useRef(false)

  const loadCore = useCallback(async () => {
    setLoading(true)
    setCurrencyError(null)
    setStoresError(null)
    try {
      const core = await inventoryLookupsService.loadCoreLookups()
      setCurrencies(core.currencies)
      setDepartments(core.departments)
      setEmployees(core.employees)
      setShops(core.shops)
      setStores(core.stores)
      setGrades(core.grades)
      setCurrencyError(parseLookupError(core.errors, 'Currency'))
      setStoresError(parseLookupError(core.errors, 'Stores'))
    } catch (err) {
      setCurrencyError(getApiErrorMessage(err, 'Failed to load inventory lookups'))
    } finally {
      setLoading(false)
    }
  }, [])

  /** OBN item master */
  const loadItemMaster = useCallback(async () => {
    setItemsLoading(true)
    setItemsError(null)
    try {
      const loaded = await inventoryLookupsService.loadItemMaster()
      setItems(loaded)
      if (!loaded.length) setItemsError('No active items returned')
    } catch (err) {
      setItemsError(getApiErrorMessage(err, 'Failed to load items'))
      setItems([])
    } finally {
      setItemsLoading(false)
    }
  }, [])

  /** MIN/STS/GRT store stock picker */
  const loadStoreStock = useCallback(async ({ fyCode, dateAsOn, storeCode }) => {
    if (!fyCode || !storeCode) {
      setItems([])
      return
    }
    setItemsLoading(true)
    setItemsError(null)
    try {
      const loaded = await inventoryLookupsService.loadStoreStockPicker({
        fyCode,
        dateAsOn,
        storeCode,
      })
      setItems(loaded)
      if (!loaded.length) setItemsError('No stock found for this store')
    } catch (err) {
      setItemsError(getApiErrorMessage(err, 'Failed to load store stock'))
      setItems([])
    } finally {
      setItemsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (coreLoadedRef.current) return
    coreLoadedRef.current = true
    loadCore()
  }, [loadCore])

  return {
    currencies,
    departments,
    employees,
    shops,
    stores,
    grades,
    items,
    loading,
    itemsLoading,
    currencyError,
    storesError,
    itemsError,
    reload: loadCore,
    loadItemMaster,
    loadStoreStock,
    setItems,
  }
}
