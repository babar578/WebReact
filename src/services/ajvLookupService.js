import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { normalizeCurrency } from '../models/CurrencyModel'
import { extractApiList } from '../utils/apiList'
import { getApiErrorMessage } from '../utils/apiError'
import { fetchWithRetry, sleep } from '../utils/fetchWithRetry'
import { departmentService } from './departmentService'
import { employeeService } from './employeeService'
import { glAccountLookupService } from './glAccountLookupService'

/**
 * AJV lookup service — dropdowns load via GET list endpoints.
 *
 * Loads run sequentially (currency → dept → emp → accounts) to avoid
 * overwhelming the API memory cache on cold start.
 *
 * @typedef {{ code: number, name: string, label: string, exRate?: number, abbr?: string }} LookupOption
 */

const DEPT_CACHE_KEY = 'webreact_dept_lookup_cache'
const EMP_CACHE_KEY = 'webreact_emp_lookup_cache'
const CACHE_TTL_MS = 30 * 60 * 1000
const LIST_GAP_MS = 350

function toOption(code, name, label, extra = {}) {
  return { code: Number(code) || 0, name: name || '', label: label || String(code), ...extra }
}

function readCache(key) {
  try {
    const raw = sessionStorage.getItem(key)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.savedAt || !Array.isArray(parsed.options)) return null
    if (Date.now() - parsed.savedAt > CACHE_TTL_MS) return null
    return parsed.options
  } catch {
    return null
  }
}

function writeCache(key, options) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ savedAt: Date.now(), options }))
  } catch {
    /* ignore */
  }
}

function mapDepartmentRows(rows) {
  return rows
    .filter((row) => Number(row.DeptCode) > 0)
    .map((row) => {
      const code = Number(row.DeptCode) || 0
      const name = row.DeptName || ''
      return toOption(code, name, `${code} | ${name}`)
    })
    .sort((a, b) => a.label.localeCompare(b.label))
}

function mapEmployeeRows(rows) {
  return rows
    .filter((row) => Number(row.EmpCode) > 0)
    .map((row) => {
      const code = Number(row.EmpCode) || 0
      const name = row.EmpName || ''
      return toOption(code, name, `${code} | ${name}`)
    })
    .sort((a, b) => a.label.localeCompare(b.label))
}

export const ajvLookupService = {
  async getCurrencies() {
    const { data } = await apiClient.get(API_ENDPOINTS.TST_CURS.LIST)
    const rows = extractApiList(data).map(normalizeCurrency)
    return rows
      .filter((row) => Number(row.CurCode) > 0)
      .map((row) => {
        const code = Number(row.CurCode) || 0
        const name = row.CurName || ''
        const exRate = Number(row.ExRate) || 1
        return toOption(code, name, `${code} | ${name} | ${exRate}`, {
          exRate,
          abbr: row.CurAbbr || row.curAbbr || '',
        })
      })
      .sort((a, b) => a.code - b.code)
  },

  async getDepartments({ useCache = true, bustCache = false } = {}) {
    if (bustCache) {
      try {
        sessionStorage.removeItem(DEPT_CACHE_KEY)
      } catch {
        /* ignore */
      }
    }
    if (useCache) {
      const cached = readCache(DEPT_CACHE_KEY)
      if (cached?.length) return cached
    }

    const rows = await fetchWithRetry(() => departmentService.getDepartments())
    const options = mapDepartmentRows(rows)
    if (options.length) writeCache(DEPT_CACHE_KEY, options)
    return options
  },

  async getEmployees({ useCache = true, bustCache = false } = {}) {
    if (bustCache) {
      try {
        sessionStorage.removeItem(EMP_CACHE_KEY)
      } catch {
        /* ignore */
      }
    }
    if (useCache) {
      const cached = readCache(EMP_CACHE_KEY)
      if (cached?.length) return cached
    }

    const rows = await fetchWithRetry(() => employeeService.getEmployees())
    const options = mapEmployeeRows(rows)
    if (options.length) writeCache(EMP_CACHE_KEY, options)
    return options
  },

  async getAccounts() {
    const rows = await glAccountLookupService.getGlAccounts({ includeInactive: true })
    return rows.map((row) => {
      const { code, name, abbr } = row
      const label = abbr ? `${code} | ${abbr} | ${name}` : `${code} | ${name}`
      return { ...row, label }
    })
  },

  /** Sequential core lookups — one API at a time with retry */
  async loadCoreLookups() {
    const errors = []
    let currencies = []
    let departments = []
    let employees = []

    try {
      currencies = await fetchWithRetry(() => this.getCurrencies())
    } catch (err) {
      errors.push(`Currency: ${getApiErrorMessage(err, 'load failed')}`)
    }

    await sleep(LIST_GAP_MS)

    try {
      departments = await this.getDepartments()
      if (!departments.length) {
        errors.push('Departments: No departments returned from GET /tST_Depts/GettST_DeptAsync')
      }
    } catch (err) {
      errors.push(`Departments: ${getApiErrorMessage(err, 'load failed')}`)
    }

    await sleep(LIST_GAP_MS)

    try {
      employees = await this.getEmployees()
      if (!employees.length) {
        errors.push('Employees: No employees returned from GET /tST_Emps/GettST_EmpAsync')
      }
    } catch (err) {
      errors.push(`Employees: ${getApiErrorMessage(err, 'load failed')}`)
    }

    return { currencies, departments, employees, errors }
  },

  async loadAccounts() {
    try {
      const accounts = await this.getAccounts()
      if (!accounts.length) {
        return {
          accounts: [],
          error: 'No GL accounts returned from GET /tSTG_GLCL4/GettSTG_GLCL4Async',
        }
      }
      return { accounts, error: null }
    } catch (err) {
      return {
        accounts: [],
        error: getApiErrorMessage(err, 'Failed to load GL accounts'),
      }
    }
  },

  async loadDeptAndEmp({ bustCache = false } = {}) {
    const errors = []
    let departments = []
    let employees = []

    try {
      departments = await this.getDepartments({ bustCache })
      if (!departments.length) {
        errors.push('Departments: No departments returned from GET /tST_Depts/GettST_DeptAsync')
      }
    } catch (err) {
      errors.push(`Departments: ${getApiErrorMessage(err, 'load failed')}`)
    }

    await sleep(LIST_GAP_MS)

    try {
      employees = await this.getEmployees({ bustCache })
      if (!employees.length) {
        errors.push('Employees: No employees returned from GET /tST_Emps/GettST_EmpAsync')
      }
    } catch (err) {
      errors.push(`Employees: ${getApiErrorMessage(err, 'load failed')}`)
    }

    return { departments, employees, errors }
  },

  /** @deprecated Use loadCoreLookups + loadAccounts */
  async loadAll() {
    const core = await this.loadCoreLookups()
    const acct = await this.loadAccounts()
    const errors = [...core.errors]
    if (acct.error) errors.push(`Accounts: ${acct.error}`)
    return {
      currencies: core.currencies,
      departments: core.departments,
      employees: core.employees,
      accounts: acct.accounts,
      errors,
    }
  },
}
