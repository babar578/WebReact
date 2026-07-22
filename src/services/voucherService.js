import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { getLoggedInFyCode } from '../utils/sessionFy'
import { fetchWithRetry } from '../utils/fetchWithRetry'
import { buildVoucherDetailXml } from '../utils/voucherDetailXml'
import {
  emptyVoucherHeader,
  normalizeVoucherHeader,
  normalizeVoucherLine,
  toMdltSTG_Vr,
} from '../models/VoucherModel'

const getMachId = () => 'WEB'

function buildCriteria({ isForSave, fyCode, userName, machId, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pFYCode: Number(fyCode) || 0,
    UName: userName || '',
    MachID: machId || getMachId(),
    pMdltSTG_Vr: model,
  }
}

/**
 * Factory — one service per TTCode (AJV, BPV, BRV, CPV, CRV, OJV).
 * @param {import('../constants/voucherRegistry').VoucherTypeConfig} config
 */
export function createVoucherService(config) {
  const ttCode = config.ttCode.toUpperCase()

  return {
    config,

    async getHeaders(fyCode) {
      const code = Number(fyCode) || getLoggedInFyCode()
      if (!code) throw new Error('Financial year is required — log in and select an FY')

      const { data } = await fetchWithRetry(
        () =>
          apiClient.post(API_ENDPOINTS.TSTG_VR.LIST_HEADERS, {
            pFYCode: code,
          }),
        { retries: 3, delayMs: 1000 }
      )

      const rows = Array.isArray(data) ? data : []
      return rows
        .map((row) => normalizeVoucherHeader(row, config))
        .filter((row) => Number(row.VrNo) > 0)
        .filter((row) => (row.TTCode || '').toUpperCase() === ttCode)
    },

    async getVoucherDetails(vrNo) {
      const no = Number(vrNo)
      if (!no) return []

      const { data } = await fetchWithRetry(
        () => apiClient.get(API_ENDPOINTS.TSTG_VR.LIST_DETAILS),
        { retries: 2, delayMs: 800 }
      )
      const rows = Array.isArray(data) ? data : []
      return rows
        .filter((row) => Number(row.VrNo ?? row.vrNo) === no)
        .map(normalizeVoucherLine)
        .sort((a, b) => (a.VrLNo || 0) - (b.VrLNo || 0))
    },

    async getByVrNo(vrNo, fyCode) {
      const no = Number(vrNo)
      const headers = await this.getHeaders(fyCode)
      const header = headers.find((h) => Number(h.VrNo) === no)
      if (!header) throw new Error(`${config.label} not found`)

      const lines = await this.getVoucherDetails(no)
      return { header, lines }
    },

    async save(header, lines, { isForSave, auditUser, fyCode } = {}) {
      const username = auditUser?.uName || auditUser?.UName || ''
      const machId = getMachId()
      const xmlVrDetl = buildVoucherDetailXml(lines)

      const audit = isForSave
        ? { uName: username, machID: machId }
        : { uNameLM: username, machIDLM: machId }

      const model = toMdltSTG_Vr(
        { ...header, FYCode: Number(fyCode) || getLoggedInFyCode() || header.FYCode },
        config,
        { audit, xmlVrDetl }
      )

      const criteria = buildCriteria({
        isForSave,
        fyCode: Number(fyCode) || getLoggedInFyCode() || header.FYCode,
        userName: username,
        machId,
        model,
      })

      const { data } = await apiClient.post(API_ENDPOINTS.TSTG_VR.SAVE_UPDATE, criteria)
      return data
    },

    create(header, lines, auditUser, fyCode) {
      return this.save(
        { ...emptyVoucherHeader(config, { fyCode }), ...header, VrNo: 0 },
        lines,
        { isForSave: true, auditUser, fyCode }
      )
    },

    update(header, lines, auditUser, fyCode) {
      return this.save(header, lines, { isForSave: false, auditUser, fyCode })
    },
  }
}

/** Cached service instances per TTCode */
const serviceCache = new Map()

/**
 * @param {import('../constants/voucherRegistry').VoucherTypeConfig} config
 */
export function getVoucherService(config) {
  const key = config.ttCode
  if (!serviceCache.has(key)) {
    serviceCache.set(key, createVoucherService(config))
  }
  return serviceCache.get(key)
}
