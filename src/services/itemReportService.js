import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { extractApiList } from '../utils/apiList'
import { fetchWithRetry } from '../utils/fetchWithRetry'
import { toItemReportCriteriaPayload } from '../models/ItemReportCriteriaModel'
import { normalizeItemLedgerRow } from '../models/ItemLedgerModel'
import { normalizeItemTrialRow } from '../models/ItemTrialModel'

const REPORT_DELAY_MS = 2000

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * @param {import('../constants/inventoryReportRegistry').InventoryReportTypeConfig} config
 * @param {import('../models/ItemReportCriteriaModel').ItemReportCriteria} criteria
 */
async function postItemReport(config, criteria) {
  let endpointKey = config.endpointKey
  if (config.slug === 'item-trial' && criteria.ByReferenceDate) {
    endpointKey = 'ITEM_TRIAL_REF_DATE'
  }

  const endpoint = API_ENDPOINTS.COM_REPORT[endpointKey]
  if (!endpoint) {
    throw new Error(`Report endpoint not configured for ${config.label}`)
  }

  await delay(REPORT_DELAY_MS)

  const payload = toItemReportCriteriaPayload(criteria)
  const { data } = await fetchWithRetry(
    () => apiClient.post(endpoint, payload),
    { retries: 2, delayMs: 800 }
  )

  return extractApiList(data)
}

/**
 * @param {import('../constants/inventoryReportRegistry').InventoryReportTypeConfig} config
 */
export function createItemReportService(config) {
  const normalizeRow =
    config.slug === 'item-ledger' ? normalizeItemLedgerRow : normalizeItemTrialRow

  return {
    config,
    async getReport(criteria) {
      const rows = await postItemReport(config, criteria)
      return rows.map(normalizeRow)
    },
  }
}

const serviceCache = new Map()

export function getItemReportService(config) {
  const key = config.slug
  if (!serviceCache.has(key)) {
    serviceCache.set(key, createItemReportService(config))
  }
  return serviceCache.get(key)
}
