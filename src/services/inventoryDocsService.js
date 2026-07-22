/**
 * Inventory store documents — /tSTI_IDs/* (OBN | MIN | STS | GRT).
 */

import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { matchesInventoryStoreType, getGrtSourceConfig } from '../constants/inventoryStoreRegistry'
import { getLoggedInFyCode } from '../utils/sessionFy'
import { extractApiList } from '../utils/apiList'
import { fetchWithRetry } from '../utils/fetchWithRetry'
import { buildInvDocDetailXml } from '../utils/invDocDetailXml'
import {
  emptyInvDocHeader,
  normalizeInvDocHeader,
  normalizeInvDocLine,
  splitInvHeaderAndLines,
  toMdltSTI_IDM,
  buildGrtFromSts,
} from '../models/InvDocModel'

const getMachId = () => 'WEB'

function pickLineRows(flatRows, invDocNo) {
  const no = Number(invDocNo)
  return (flatRows || [])
    .filter((r) => Number(r.InvDocNo ?? r.invDocNo) === no)
    .filter((r) => Number(r.InvDocLNo ?? r.invDocLNo) > 0)
    .map((r) => normalizeInvDocLine(r))
    .sort((a, b) => (a.InvDocLNo || 0) - (b.InvDocLNo || 0))
}

function buildCriteria({ isForSave, fyCode, idCode, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pFYCode: Number(fyCode) || 0,
    pIDCode: idCode != null ? Number(idCode) : undefined,
    pMdltSTI_ID: model,
  }
}

/**
 * @param {import('../constants/inventoryStoreRegistry').InventoryStoreTypeConfig} config
 */
export function createInventoryDocsService(config) {
  return {
    config,

    async getHeaders(fyCode) {
      const code = Number(fyCode) || getLoggedInFyCode()
      if (!code) throw new Error('Financial year is required — log in and select an FY')

      const { data } = await fetchWithRetry(
        () => apiClient.post(API_ENDPOINTS.TSTI_IDS.LIST_HEADERS, { pFYCode: code }),
        { retries: 3, delayMs: 1000 }
      )

      const rows = extractApiList(data)
      return rows
        .map((row) => normalizeInvDocHeader(row, config))
        .filter((row) => Number(row.InvDocNo) > 0)
        .filter((row) => matchesInventoryStoreType(config, row))
    },

    async getDetailRows(fyCode) {
      const fy = Number(fyCode) || getLoggedInFyCode()
      const { data } = await fetchWithRetry(
        () => apiClient.get(API_ENDPOINTS.TSTI_IDS.LIST_DETAILS),
        { retries: 2, delayMs: 800 }
      )
      const rows = extractApiList(data)
      if (!fy) return rows
      return rows.filter((r) => Number(r.FYCode ?? r.fyCode) === fy)
    },

    async getByInvDocNo(invDocNo, fyCode) {
      const no = Number(invDocNo)
      if (!no) throw new Error('Document number is required')

      const headers = await this.getHeaders(fyCode)
      const header = headers.find((h) => Number(h.InvDocNo) === no)
      if (!header) throw new Error(`${config.label} not found`)

      const fy = Number(fyCode) || getLoggedInFyCode()
      const flatRows = await this.getDetailRows(fy)
      const split = splitInvHeaderAndLines(flatRows, no, config)
      const lines = split?.lines?.length ? split.lines : pickLineRows(flatRows, no)

      return { header: split?.header || header, lines }
    },

    async save(header, lines, { isForSave, auditUser, fyCode } = {}) {
      const username = auditUser?.uName || auditUser?.UName || ''
      const machId = getMachId()
      const xmlVrDetl = buildInvDocDetailXml(lines)

      const audit = { uName: username, machID: machId }
      const model = toMdltSTI_IDM(
        { ...header, FYCode: Number(fyCode) || getLoggedInFyCode() || header.FYCode },
        config,
        { audit, xmlVrDetl }
      )

      const criteria = buildCriteria({
        isForSave,
        fyCode: Number(fyCode) || getLoggedInFyCode() || header.FYCode,
        idCode: isForSave ? undefined : header.InvDocNo,
        model,
      })

      const { data } = await apiClient.post(API_ENDPOINTS.TSTI_IDS.SAVE_UPDATE, criteria)
      return data
    },

    create(header, lines, auditUser, fyCode) {
      return this.save(
        { ...emptyInvDocHeader(config, { fyCode }), ...header, InvDocNo: 0 },
        lines,
        { isForSave: true, auditUser, fyCode }
      )
    },

    update(header, lines, auditUser, fyCode) {
      return this.save(header, lines, { isForSave: false, auditUser, fyCode })
    },

    /**
     * Locked STS headers eligible as GRT source.
     */
    async getLockedStsHeaders(fyCode) {
      const stsConfig = getGrtSourceConfig()
      const stsService = createInventoryDocsService(stsConfig)
      const headers = await stsService.getHeaders(fyCode)
      return headers.filter((h) => h.IsLocked === true)
    },

    /**
     * Load locked STS and map to GRT create payload (store swap + line copy).
     */
    async loadSourceSts(stsInvDocNo, fyCode, financialYear) {
      const stsConfig = getGrtSourceConfig()
      const stsService = createInventoryDocsService(stsConfig)
      const { header, lines } = await stsService.getByInvDocNo(stsInvDocNo, fyCode)

      if (!header.IsLocked) {
        throw new Error('Source Store Transfer must be locked before creating Goods Received')
      }

      return buildGrtFromSts(header, lines, config, {
        fyCode: Number(fyCode) || getLoggedInFyCode(),
        financialYear,
      })
    },

    async setLocked(header, isLocked, auditUser) {
      const username = auditUser?.uName || auditUser?.UName || ''
      const machId = getMachId()
      const criteria = {
        pIsForSave: true,
        pIDCode: Number(header.InvDocNo),
        pMdltSTI_ID: {
          invDocNo: Number(header.InvDocNo),
          InvDocNo: Number(header.InvDocNo),
          isLocked: Boolean(isLocked),
          IsLocked: Boolean(isLocked),
          uName: username,
          UName: username,
          machID: machId,
          MachID: machId,
        },
      }
      const { data } = await apiClient.post(API_ENDPOINTS.TSTI_IDS.LOCK, criteria)
      return data
    },
  }
}

const serviceCache = new Map()

/**
 * @param {import('../constants/inventoryStoreRegistry').InventoryStoreTypeConfig} config
 */
export function getInventoryDocsService(config) {
  const key = config.pTranType
  if (!serviceCache.has(key)) {
    serviceCache.set(key, createInventoryDocsService(config))
  }
  return serviceCache.get(key)
}
