import { useCallback, useEffect, useState } from 'react'
import { ajvLookupService } from '../services/ajvLookupService'
import { glAccountLookupService } from '../services/glAccountLookupService'

function parseLookupError(errors, prefix) {
  const match = errors?.find((e) => e.startsWith(`${prefix}:`))
  return match ? match.replace(new RegExp(`^${prefix}:\\s*`), '') : null
}

/**
 * Loads AJV dropdown data — sequential API calls to avoid cold-start failures.
 */
export function useAjvLookups() {
  const [currencies, setCurrencies] = useState([])
  const [departments, setDepartments] = useState([])
  const [employees, setEmployees] = useState([])
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [accountsLoading, setAccountsLoading] = useState(true)
  const [deptEmpLoading, setDeptEmpLoading] = useState(false)
  const [currencyError, setCurrencyError] = useState(null)
  const [departmentsError, setDepartmentsError] = useState(null)
  const [employeesError, setEmployeesError] = useState(null)
  const [accountsError, setAccountsError] = useState(null)

  const loadAccounts = useCallback(async ({ clearCache = false } = {}) => {
    if (clearCache) glAccountLookupService.clearCache()
    setAccountsLoading(true)
    setAccountsError(null)
    try {
      const { accounts: loaded, error: acctErr } = await ajvLookupService.loadAccounts()
      setAccounts(loaded)
      if (acctErr) setAccountsError(acctErr)
    } catch (err) {
      setAccounts([])
      setAccountsError(err.message || 'Failed to load GL accounts')
    } finally {
      setAccountsLoading(false)
    }
  }, [])

  const loadDeptEmp = useCallback(async ({ bustCache = false } = {}) => {
    setDeptEmpLoading(true)
    setDepartmentsError(null)
    setEmployeesError(null)
    try {
      const result = await ajvLookupService.loadDeptAndEmp({ bustCache })
      setDepartments(result.departments)
      setEmployees(result.employees)
      setDepartmentsError(parseLookupError(result.errors, 'Departments'))
      setEmployeesError(parseLookupError(result.errors, 'Employees'))
    } catch (err) {
      const msg = err.message || 'Failed to load departments / employees'
      setDepartmentsError(msg)
      setEmployeesError(msg)
    } finally {
      setDeptEmpLoading(false)
    }
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    setAccountsLoading(true)
    setCurrencyError(null)
    setDepartmentsError(null)
    setEmployeesError(null)
    setAccountsError(null)

    try {
      const core = await ajvLookupService.loadCoreLookups()
      setCurrencies(core.currencies)
      setDepartments(core.departments)
      setEmployees(core.employees)
      setCurrencyError(parseLookupError(core.errors, 'Currency'))
      setDepartmentsError(parseLookupError(core.errors, 'Departments'))
      setEmployeesError(parseLookupError(core.errors, 'Employees'))
    } catch (err) {
      setCurrencyError(err.message || 'Failed to load dropdown data')
    } finally {
      setLoading(false)
    }

    await loadAccounts()
  }, [loadAccounts])

  useEffect(() => {
    load()
  }, [load])

  return {
    currencies,
    departments,
    employees,
    accounts,
    loading,
    accountsLoading,
    deptEmpLoading,
    currencyError,
    departmentsError,
    employeesError,
    accountsError,
    refresh: load,
    refreshAccounts: () => loadAccounts({ clearCache: true }),
    refreshDeptEmp: () => loadDeptEmp({ bustCache: true }),
  }
}
