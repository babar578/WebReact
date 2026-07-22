import { useCallback, useEffect, useRef, useState } from 'react'
import { purchaseLookupService } from '../services/purchaseLookupService'

function parseLookupError(errors, prefix) {
  const match = errors?.find((e) => e.startsWith(`${prefix}:`))
  return match ? match.replace(new RegExp(`^${prefix}:\\s*`), '') : null
}

/**
 * Purchase module lookups — sequential API calls (same pattern as AJV).
 * Items load from the full item master list (not store-scoped).
 */
export function usePurchaseLookups() {
  const [currencies, setCurrencies] = useState([])
  const [departments, setDepartments] = useState([])
  const [employees, setEmployees] = useState([])
  const [shops, setShops] = useState([])
  const [stores, setStores] = useState([])
  const [taxes, setTaxes] = useState([])
  const [grades, setGrades] = useState([])
  const [suppliers, setSuppliers] = useState([])
  const [customers, setCustomers] = useState([])
  const [items, setItems] = useState([])

  const [loading, setLoading] = useState(true)
  const [suppliersLoading, setSuppliersLoading] = useState(false)
  const [customersLoading, setCustomersLoading] = useState(false)
  const [itemsLoading, setItemsLoading] = useState(false)

  const [currencyError, setCurrencyError] = useState(null)
  const [shopsError, setShopsError] = useState(null)
  const [storesError, setStoresError] = useState(null)
  const [suppliersError, setSuppliersError] = useState(null)
  const [customersError, setCustomersError] = useState(null)
  const [itemsError, setItemsError] = useState(null)

  const coreLoadedRef = useRef(false)

  const loadCore = useCallback(async () => {
    setLoading(true)
    setCurrencyError(null)
    setShopsError(null)
    setStoresError(null)
    try {
      const core = await purchaseLookupService.loadCoreLookups()
      setCurrencies(core.currencies)
      setDepartments(core.departments)
      setEmployees(core.employees)
      setShops(core.shops)
      setStores(core.stores)
      setTaxes(core.taxes)
      setGrades(core.grades)
      setCurrencyError(parseLookupError(core.errors, 'Currency'))
      setShopsError(parseLookupError(core.errors, 'Shops'))
      setStoresError(parseLookupError(core.errors, 'Stores'))
    } catch (err) {
      setCurrencyError(err.message || 'Failed to load purchase lookups')
    } finally {
      setLoading(false)
    }
  }, [])

  const loadSuppliers = useCallback(async () => {
    setSuppliersLoading(true)
    setSuppliersError(null)
    try {
      const loaded = await purchaseLookupService.loadSuppliers()
      setSuppliers(loaded)
      if (!loaded.length) {
        setSuppliersError('No suppliers returned from GL account lookup')
      }
    } catch (err) {
      setSuppliersError(err.message || 'Failed to load suppliers')
      setSuppliers([])
    } finally {
      setSuppliersLoading(false)
    }
  }, [])

  const loadCustomers = useCallback(async () => {
    setCustomersLoading(true)
    setCustomersError(null)
    try {
      const loaded = await purchaseLookupService.loadCustomers()
      setCustomers(loaded)
      if (!loaded.length) {
        setCustomersError('No customers returned from GL account lookup')
      }
    } catch (err) {
      setCustomersError(err.message || 'Failed to load customers')
      setCustomers([])
    } finally {
      setCustomersLoading(false)
    }
  }, [])

  const loadItems = useCallback(async () => {
    setItemsLoading(true)
    setItemsError(null)
    try {
      const loaded = await purchaseLookupService.loadItems()
      setItems(loaded)
      if (!loaded.length) {
        setItemsError('No items returned from item master')
      }
    } catch (err) {
      setItemsError(err.message || 'Failed to load items')
      setItems([])
    } finally {
      setItemsLoading(false)
    }
  }, [])

  useEffect(() => {
    if (coreLoadedRef.current) return
    coreLoadedRef.current = true

    const init = async () => {
      await loadCore()
      await loadSuppliers()
      await loadCustomers()
      await loadItems()
    }
    init()
  }, [loadCore, loadSuppliers, loadCustomers, loadItems])

  const refresh = useCallback(async () => {
    await loadCore()
    await loadSuppliers()
    await loadCustomers()
    await loadItems()
  }, [loadCore, loadSuppliers, loadCustomers, loadItems])

  return {
    currencies,
    departments,
    employees,
    shops,
    stores,
    taxes,
    grades,
    suppliers,
    customers,
    items,
    loading,
    suppliersLoading,
    customersLoading,
    itemsLoading,
    currencyError,
    shopsError,
    storesError,
    suppliersError,
    customersError,
    itemsError,
    refresh,
    refreshSuppliers: loadSuppliers,
    refreshCustomers: loadCustomers,
    refreshItems: loadItems,
  }
}
