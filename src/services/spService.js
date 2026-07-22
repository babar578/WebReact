import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { getDefaultSaleTypeForConfig } from '../constants/saleTypes'
import { getLoggedInFyCode } from '../utils/sessionFy'
import { extractApiList } from '../utils/apiList'
import { fetchWithRetry } from '../utils/fetchWithRetry'
import { buildPurchaseDetailXml } from '../utils/purchaseDetailXml'
import {
  emptyPurchaseHeader,
  normalizePurchaseHeader,
  normalizePurchaseLine,
  splitHeaderAndLines,
  toMdltTI_SPM,
} from '../models/PurchaseModel'

const getMachId = () => 'WEB'

function pickLineRows(flatRows, spInvNo, config) {
  const no = Number(spInvNo)
  const split = splitHeaderAndLines(flatRows, no, config)
  if (split?.lines?.length) return split.lines

  return (flatRows || [])
    .filter((r) => Number(r.SPInvNo ?? r.spInvNo) === no)
    .filter((r) => Number(r.SPInvLNo ?? r.spInvLNo) > 0)
    .map((r) => normalizePurchaseLine(r, { isReturn: config.isReturn }))
    .sort((a, b) => (a.SPInvLNo || 0) - (b.SPInvLNo || 0))
}

function buildCriteria({ isForSave, fyCode, spInvNo, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pFYCode: Number(fyCode) || 0,
    pSPInvNo: spInvNo != null ? Number(spInvNo) : undefined,
    pMdltTI_SPM: model,
  }
}

/**
 * Shared tSTG_SP service for purchase and sale documents.
 * @param {object} config — purchase or sale type config
 * @param {{ matchesType: Function, documentLabel?: string }} options
 */
export function createSpService(config, { matchesType, documentLabel = 'invoice' }) {
  return {
    config,

    async getHeaders(fyCode, shopCode) {
      const code = Number(fyCode) || getLoggedInFyCode()
      if (!code) throw new Error('Financial year is required — log in and select an FY')

      const shop = Number(shopCode) || 0
      const body = { pFYCode: code }
      if (shop > 0) body.pShopCode = shop

      const { data } = await fetchWithRetry(
        () => apiClient.post(API_ENDPOINTS.TSTG_SP.LIST_HEADERS, body),
        { retries: 3, delayMs: 1000 }
      )

      const rows = extractApiList(data)
      return rows
        .map((row) => normalizePurchaseHeader(row, config))
        .filter((row) => Number(row.SPInvNo) > 0)
        .filter((row) => matchesType(config, row))
    },

    async getDetailRows(fyCode) {
      const fy = Number(fyCode) || getLoggedInFyCode()
      const { data } = await fetchWithRetry(
        () => apiClient.get(API_ENDPOINTS.TSTG_SP.LIST_DETAILS),
        { retries: 2, delayMs: 800 }
      )
      const rows = extractApiList(data)
      if (!fy) return rows
      return rows.filter((r) => Number(r.FYCode ?? r.fyCode) === fy)
    },

    async getDetailRowsByShop(fyCode, shopCode) {
      const fy = Number(fyCode) || getLoggedInFyCode()
      const shop = Number(shopCode) || 0
      if (!fy || !shop) return []

      const { data } = await fetchWithRetry(
        () =>
          apiClient.post(API_ENDPOINTS.TSTG_SP.LIST_DETAILS_SHOP, {
            pFYCode: fy,
            pShopCode: shop,
          }),
        { retries: 2, delayMs: 800 }
      )
      return extractApiList(data)
    },

    async getBySpInvNo(spInvNo, fyCode, shopCode) {
      const no = Number(spInvNo)
      if (!no) throw new Error(`${documentLabel} number is required`)

      const headers = await this.getHeaders(fyCode, shopCode)
      const header = headers.find((h) => Number(h.SPInvNo) === no)
      if (!header) throw new Error(`${config.label} not found`)

      const fy = Number(fyCode) || getLoggedInFyCode()
      let flatRows = await this.getDetailRows(fy)
      let lines = pickLineRows(flatRows, no, config)

      if (!lines.length) {
        const shop = Number(header.ShopCode) || Number(shopCode) || 0
        flatRows = await this.getDetailRowsByShop(fy, shop)
        lines = pickLineRows(flatRows, no, config)
      }

      const split = splitHeaderAndLines(flatRows, no, config)

      return { header: split?.header || header, lines }
    },

    async save(header, lines, { isForSave, auditUser, fyCode } = {}) {
      const username = auditUser?.uName || auditUser?.UName || ''
      const machId = getMachId()
      const xmlVrDetl = buildPurchaseDetailXml(lines, { isReturn: config.isReturn })

      const audit = isForSave
        ? { uName: username, machID: machId }
        : { uName: username, machID: machId }

      const model = toMdltTI_SPM(
        { ...header, FYCode: Number(fyCode) || getLoggedInFyCode() || header.FYCode },
        config,
        { audit, xmlVrDetl }
      )

      const criteria = buildCriteria({
        isForSave,
        fyCode: Number(fyCode) || getLoggedInFyCode() || header.FYCode,
        spInvNo: isForSave ? undefined : header.SPInvNo,
        model,
      })

      const { data } = await apiClient.post(API_ENDPOINTS.TSTG_SP.SAVE_UPDATE, criteria)
      return data
    },

    create(header, lines, auditUser, fyCode) {
      return this.save(
        { ...emptyPurchaseHeader(config, { fyCode }), ...header, SPInvNo: 0 },
        lines,
        { isForSave: true, auditUser, fyCode }
      )
    },

    update(header, lines, auditUser, fyCode) {
      return this.save(header, lines, { isForSave: false, auditUser, fyCode })
    },

    async setLocked(header, isLocked, auditUser) {
      const username = auditUser?.uName || auditUser?.UName || ''
      const machId = getMachId()
      const criteria = {
        pIsForSave: true,
        pSPInvNo: Number(header.SPInvNo),
        pMdltTI_SPM: {
          spInvNo: Number(header.SPInvNo),
          isLocked: Boolean(isLocked),
          uName: username,
          machID: machId,
        },
      }
      const { data } = await apiClient.post(API_ENDPOINTS.TSTG_SP.LOCK, criteria)
      return data
    },

    async post(header, auditUser) {
      const username = auditUser?.uName || auditUser?.UName || ''
      const machId = getMachId()
      const criteria = {
        pIsForSave: true,
        pSPInvNo: Number(header.SPInvNo),
        pMdltTI_SPM: {
          spInvNo: Number(header.SPInvNo),
          uName: username,
          machID: machId,
        },
      }
      const { data } = await apiClient.post(API_ENDPOINTS.TSTG_SP.POST, criteria)
      return data
    },

    async unpost(header, auditUser) {
      const username = auditUser?.uName || auditUser?.UName || ''
      const machId = getMachId()
      const criteria = {
        pIsForSave: true,
        pSPInvNo: Number(header.SPInvNo),
        pMdltTI_SPM: {
          spInvNo: Number(header.SPInvNo),
          uName: username,
          machID: machId,
        },
      }
      const { data } = await apiClient.post(API_ENDPOINTS.TSTG_SP.UNPOST, criteria)
      return data
    },

    /** Load source invoice for return entry */
    async loadSourceInvoice(spInvNo, fyCode, shopCode, sourceConfig) {
      const { header, lines } = await this.getBySpInvNo(spInvNo, fyCode, shopCode)
      if (!header.IsPosted || !header.IsLocked) {
        throw new Error(`Source ${documentLabel} must be posted and locked`)
      }
      if (header.TTCode !== sourceConfig.ttCode || Boolean(header.IsCash) !== sourceConfig.isCash) {
        throw new Error(`Source ${documentLabel} cash/credit type does not match`)
      }

      const returnLines = lines.map((line) =>
        normalizePurchaseLine(
          {
            ...line,
            SPInvNoRef: header.SPInvNo,
            SPInvLNoRef: line.SPInvLNo,
            SPInvNoFRef: header.SPInvNoF,
            SPInvDateRef: header.SPInvDate,
            QtyCleared: '',
            xQtyBal: line.xQtyBal || line.Qty,
          },
          { isReturn: true }
        )
      )

      return {
        header: {
          ...emptyPurchaseHeader(config, { fyCode, shopCode: header.ShopCode }),
          SaleType: getDefaultSaleTypeForConfig(config),
          RefDocNo: header.SPInvNo,
          RefDocNoF: header.SPInvNoF,
          GLCL4Code: header.GLCL4Code,
          GLCL4Name: header.GLCL4Name,
          GLCL4Abbr: header.GLCL4Abbr,
          ShopCode: header.ShopCode,
          ShopName: header.ShopName,
          StoreCode: header.StoreCode,
          StoreName: header.StoreName,
          CurCode: header.CurCode,
          CurName: header.CurName,
          CurAbbr: header.CurAbbr,
          ExRate: header.ExRate,
          CPerson: header.CPerson,
          PAddress: header.PAddress,
        },
        lines: returnLines,
      }
    },
  }
}
