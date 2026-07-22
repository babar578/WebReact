import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { extractApiList } from '../utils/apiList'
import { fetchWithRetry } from '../utils/fetchWithRetry'
import { toReportCriteriaPayload } from '../models/ReportCriteriaModel'
import { normalizeAccountLedgerRow } from '../models/AccountLedgerModel'
import { normalizeTrialBalanceRow } from '../models/TrialBalanceModel'

/**
 * @param {import('../constants/reportRegistry').ReportTypeConfig} config
 * @param {import('../models/ReportCriteriaModel').ReportCriteria} criteria
 */
async function postReport(config, criteria) {
  const endpoint = API_ENDPOINTS.COM_REPORT[config.endpointKey]
  if (!endpoint) {
    throw new Error(`Report endpoint not configured for ${config.label}`)
  }

  const payload = toReportCriteriaPayload(criteria)

  const { data } = await fetchWithRetry(
    () => apiClient.post(endpoint, payload),
    { retries: 2, delayMs: 800 }
  )

  return extractApiList(data)
}

/**
 * Factory — one service per report type (Account Ledger, Trial Balance).
 * @param {import('../constants/reportRegistry').ReportTypeConfig} config
 */
export function createComReportService(config) {
  const normalizeRow =
    config.endpointKey === 'ACCOUNT_TRIAL_BAL'
      ? normalizeTrialBalanceRow
      : normalizeAccountLedgerRow

  return {
    config,

    /**
     * @param {import('../models/ReportCriteriaModel').ReportCriteria} criteria
     */
    async getReport(criteria) {
      const rows = await postReport(config, criteria)
      return rows.map(normalizeRow)
    },
  }
}

const serviceCache = new Map()

/**
 * @param {import('../constants/reportRegistry').ReportTypeConfig} config
 */
export function getComReportService(config) {
  const key = config.slug
  if (!serviceCache.has(key)) {
    serviceCache.set(key, createComReportService(config))
  }
  return serviceCache.get(key)
}

export const comReportService = {
  getAccountLedger(criteria) {
    return getComReportService({ endpointKey: 'ACCOUNT_LEDGER', slug: 'account-ledger' }).getReport(
      criteria
    )
  },
  getTrialBalance(criteria) {
    return getComReportService({ endpointKey: 'ACCOUNT_TRIAL_BAL', slug: 'trial-balance' }).getReport(
      criteria
    )
  },
}
