/**
 * Dashboard data gateway — live bmSmartX APIs only.
 * Parallel fetch + short TTL cache. No hardcoded KPI values.
 */

import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { extractApiList } from '../utils/apiList'
import { fetchWithRetry } from '../utils/fetchWithRetry'
import { getLoggedInFyCode } from '../utils/sessionFy'
import { getFyDateRange } from '../utils/fyDates'
import { emptyReportCriteria, toReportCriteriaPayload } from '../models/ReportCriteriaModel'
import { normalizeTrialBalanceRow } from '../models/TrialBalanceModel'
import { emptyItemReportCriteria, toItemReportCriteriaPayload } from '../models/ItemReportCriteriaModel'
import { normalizeItemTrialRow } from '../models/ItemTrialModel'
import { normalizePurchaseHeader, normalizePurchaseLine } from '../models/PurchaseModel'
import { normalizeVoucherHeader } from '../models/VoucherModel'
import { normalizeInvDocHeader } from '../models/InvDocModel'
import { INVENTORY_STORE_TYPES } from '../constants/inventoryStoreRegistry'
import { SALE_TYPES } from '../constants/saleRegistry'
import { PURCHASE_TYPES } from '../constants/purchaseRegistry'
import { VOUCHER_TYPES } from '../constants/voucherRegistry'
import { employeeService } from './employeeService'
import { storeService } from './storeService'
import { buildDashboardBundle } from '../modules/dashboard/utils/aggregators'
import { buildAiInsights } from '../modules/dashboard/utils/aiInsights'

const CACHE_TTL_MS = 90_000
const cache = new Map()

function cacheGet(key) {
  const hit = cache.get(key)
  if (!hit) return null
  if (Date.now() - hit.at > CACHE_TTL_MS) {
    cache.delete(key)
    return null
  }
  return hit.value
}

function cacheSet(key, value) {
  cache.set(key, { at: Date.now(), value })
}

async function fetchSpHeaders(fyCode, shopCode) {
  const body = { pFYCode: fyCode }
  if (shopCode > 0) body.pShopCode = shopCode
  const { data } = await fetchWithRetry(
    () => apiClient.post(API_ENDPOINTS.TSTG_SP.LIST_HEADERS, body),
    { retries: 2, delayMs: 700 }
  )
  const rows = extractApiList(data)
  const probe = SALE_TYPES[0] || PURCHASE_TYPES[0]
  return rows
    .map((row) => normalizePurchaseHeader(row, probe))
    .filter((row) => Number(row.SPInvNo) > 0)
}

async function fetchSpLines(fyCode) {
  try {
    const { data } = await fetchWithRetry(
      () => apiClient.get(API_ENDPOINTS.TSTG_SP.LIST_DETAILS),
      { retries: 1, delayMs: 600 }
    )
    const rows = extractApiList(data)
    return rows
      .filter((r) => !fyCode || Number(r.FYCode ?? r.fyCode) === fyCode)
      .filter((r) => Number(r.SPInvLNo ?? r.spInvLNo) > 0)
      .map((r) => normalizePurchaseLine(r, { isReturn: false }))
  } catch {
    return []
  }
}

async function fetchVoucherHeaders(fyCode) {
  const { data } = await fetchWithRetry(
    () => apiClient.post(API_ENDPOINTS.TSTG_VR.LIST_HEADERS, { pFYCode: fyCode }),
    { retries: 2, delayMs: 700 }
  )
  const rows = Array.isArray(data) ? data : extractApiList(data)
  const probe = VOUCHER_TYPES[0]
  return rows
    .map((row) => normalizeVoucherHeader(row, probe))
    .filter((row) => Number(row.VrNo) > 0)
}

async function fetchInvHeaders(fyCode) {
  const { data } = await fetchWithRetry(
    () => apiClient.post(API_ENDPOINTS.TSTI_IDS.LIST_HEADERS, { pFYCode: fyCode }),
    { retries: 2, delayMs: 700 }
  )
  const rows = extractApiList(data)
  const probe = INVENTORY_STORE_TYPES[0]
  return rows
    .map((row) => normalizeInvDocHeader(row, probe))
    .filter((row) => Number(row.InvDocNo) > 0)
}

async function fetchTrialBalance({ fyCode, financialYear, curCode }) {
  const criteria = emptyReportCriteria({ fyCode, financialYear, curCode })
  const { data } = await fetchWithRetry(
    () => apiClient.post(API_ENDPOINTS.COM_REPORT.ACCOUNT_TRIAL_BAL, toReportCriteriaPayload(criteria)),
    { retries: 2, delayMs: 800 }
  )
  return extractApiList(data).map(normalizeTrialBalanceRow)
}

async function fetchItemTrial({ fyCode, financialYear, curCode, storeCode }) {
  if (!storeCode) return []
  const criteria = emptyItemReportCriteria({
    fyCode,
    financialYear,
    curCode,
    storeCode,
    byReferenceDate: true,
  })
  const range = getFyDateRange(financialYear)
  criteria.DateFrom = range.start
  criteria.DateTo = range.end

  try {
    const { data } = await fetchWithRetry(
      () =>
        apiClient.post(
          API_ENDPOINTS.COM_REPORT.ITEM_TRIAL_REF_DATE,
          toItemReportCriteriaPayload(criteria)
        ),
      { retries: 1, delayMs: 800 }
    )
    return extractApiList(data).map(normalizeItemTrialRow)
  } catch {
    try {
      const { data } = await fetchWithRetry(
        () =>
          apiClient.post(API_ENDPOINTS.COM_REPORT.ITEM_TRIAL, toItemReportCriteriaPayload(criteria)),
        { retries: 1, delayMs: 800 }
      )
      return extractApiList(data).map(normalizeItemTrialRow)
    } catch {
      return []
    }
  }
}

/**
 * Load complete dashboard payload for the logged-in FY.
 * @param {{ fyCode?: number, financialYear?: object, shopCode?: number, curCode?: number, force?: boolean }} opts
 */
export async function loadDashboardData(opts = {}) {
  const fyCode = Number(opts.fyCode) || getLoggedInFyCode()
  if (!fyCode) throw new Error('Financial year is required — log in and select an FY')

  const shopCode = Number(opts.shopCode) || 0
  const curCode = Number(opts.curCode) || 1
  const cacheKey = `dash:${fyCode}:${shopCode}:${curCode}`

  if (!opts.force) {
    const cached = cacheGet(cacheKey)
    if (cached) return cached
  }

  const range = getFyDateRange(opts.financialYear)

  const [spHeaders, vouchers, invHeaders, stores, employees, trialBalance] = await Promise.all([
    fetchSpHeaders(fyCode, shopCode),
    fetchVoucherHeaders(fyCode),
    fetchInvHeaders(fyCode),
    storeService.getStores().catch(() => []),
    employeeService.getEmployees().catch(() => []),
    fetchTrialBalance({ fyCode, financialYear: opts.financialYear, curCode }).catch(() => []),
  ])

  const storeCodes = stores
    .map((s) => Number(s.StoreCode ?? s.storeCode ?? s.code) || 0)
    .filter((code) => code > 0)
    .slice(0, 8)

  const [spLines, itemTrialBatches] = await Promise.all([
    fetchSpLines(fyCode),
    Promise.all(
      storeCodes.map((storeCode) =>
        fetchItemTrial({
          fyCode,
          financialYear: opts.financialYear,
          curCode,
          storeCode,
        })
      )
    ),
  ])

  const itemTrial = itemTrialBatches.flat()

  const bundle = buildDashboardBundle({
    spHeaders,
    spLines,
    vouchers,
    trialBalance,
    invHeaders,
    itemTrial,
    stores,
    employees,
    dateFrom: range.start,
    dateTo: range.end,
  })

  const ai = buildAiInsights(bundle)
  const result = {
    ...bundle,
    ai,
    storeCodeUsed: storeCodes.length ? storeCodes.join(', ') : 0,
  }

  cacheSet(cacheKey, result)
  return result
}

export function clearDashboardCache() {
  cache.clear()
}

export const dashboardService = {
  load: loadDashboardData,
  clearCache: clearDashboardCache,
}
