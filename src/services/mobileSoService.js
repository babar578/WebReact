/**
 * Mobile Sales Order service — /tTI_SO/*
 */

import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { matchesMobileSoType } from '../constants/mobileSoRegistry'
import { extractApiList } from '../utils/apiList'
import { fetchWithRetry } from '../utils/fetchWithRetry'
import { shopParameterService } from './shopParameterService'
import {
  aggregateMobileSoHeaders,
  buildParameterNameMap,
  enrichMobileSoHeaderWithParameterNames,
  normalizeMobileSoHeader,
  splitMobileSoHeaderAndLines,
  toMdltTI_SOM,
} from '../models/MobileSoModel'

const getMachId = () => 'WEB'

/** Cached Top Parameters (AREA/ZONE/TERR/DIST/DIVS/CHNL/SCHN) for ID → name lookup */
let parameterNameMapCache = null
let parameterNameMapPromise = null

async function getParameterNameMap() {
  if (parameterNameMapCache) return parameterNameMapCache
  if (!parameterNameMapPromise) {
    parameterNameMapPromise = shopParameterService
      .getParameters()
      .then((rows) => {
        parameterNameMapCache = buildParameterNameMap(rows)
        return parameterNameMapCache
      })
      .catch(() => {
        parameterNameMapPromise = null
        return new Map()
      })
  }
  return parameterNameMapPromise
}

function enrichHeader(header, nameMap) {
  return enrichMobileSoHeaderWithParameterNames(header, nameMap)
}

function enrichHeaders(headers, nameMap) {
  return (headers || []).map((h) => enrichHeader(h, nameMap))
}

function buildCriteria({ isForSave, ttCode, soNo, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pTTCode: ttCode || undefined,
    SONo: soNo != null ? Number(soNo) : undefined,
    pMdltTI_SOM: model,
  }
}

/**
 * @param {import('../constants/mobileSoRegistry').MobileSoTypeConfig} config
 */
export function createMobileSoService(config) {
  return {
    config,

    /** Flat header+detail rows from GettTI_SOAsync */
    async getDetailRows() {
      const { data } = await fetchWithRetry(
        () => apiClient.get(API_ENDPOINTS.TTI_SO.LIST_DETAILS),
        { retries: 3, delayMs: 1000 }
      )
      return extractApiList(data)
    },

    /** Aggregated order headers for the list grid */
    async getHeaders() {
      const [rows, nameMap] = await Promise.all([this.getDetailRows(), getParameterNameMap()])
      return enrichHeaders(
        aggregateMobileSoHeaders(rows, config).filter((row) =>
          matchesMobileSoType(config, row)
        ),
        nameMap
      )
    },

    /**
     * Load one order (header + lines) by SONo.
     * @param {number|string} soNo
     */
    async getBySONo(soNo) {
      const no = Number(soNo)
      if (!no) throw new Error('Sales order number is required')

      const [flatRows, nameMap] = await Promise.all([
        this.getDetailRows(),
        getParameterNameMap(),
      ])
      const split = splitMobileSoHeaderAndLines(flatRows, no, config)
      if (!split?.header) throw new Error(`${config.label} #${no} not found`)

      if (!matchesMobileSoType(config, split.header)) {
        throw new Error(`${config.label} #${no} not found for type ${config.ttCode}`)
      }

      return {
        header: enrichHeader(split.header, nameMap),
        lines: split.lines,
      }
    },

    /**
     * Optional header seed from GettTI_SOHAsync (pTTCode required by API).
     * @param {string} [ttCode]
     */
    async getHeaderSeed(ttCode) {
      const code = ttCode || config.ttCode
      const [{ data }, nameMap] = await Promise.all([
        fetchWithRetry(
          () => apiClient.post(API_ENDPOINTS.TTI_SO.LIST_HEADERS, { pTTCode: code }),
          { retries: 2, delayMs: 800 }
        ),
        getParameterNameMap(),
      ])
      const rows = extractApiList(data)
      if (!rows.length) return null
      return enrichHeader(normalizeMobileSoHeader(rows[0], config), nameMap)
    },

    async setLocked(header, isLocked, auditUser) {
      const username = auditUser?.uName || auditUser?.UName || ''
      const criteria = buildCriteria({
        isForSave: true,
        soNo: header.SONo,
        model: {
          soNo: Number(header.SONo),
          SONo: Number(header.SONo),
          isLocked: Boolean(isLocked),
          IsLocked: Boolean(isLocked),
          uName: username,
          UName: username,
          machID: getMachId(),
          MachID: getMachId(),
        },
      })
      const { data } = await apiClient.post(API_ENDPOINTS.TTI_SO.LOCK, criteria)
      return data
    },

    async bumpPrintCounter(header, auditUser) {
      const username = auditUser?.uName || auditUser?.UName || ''
      const model = toMdltTI_SOM(header, config, {
        audit: { uName: username, machID: getMachId() },
      })
      const criteria = buildCriteria({
        isForSave: true,
        soNo: header.SONo,
        model,
      })
      try {
        const { data } = await apiClient.post(API_ENDPOINTS.TTI_SO.PRINT_COUNTER, criteria)
        return data
      } catch {
        /* Print counter may be unavailable — ignore for preview */
        return null
      }
    },
  }
}

const serviceCache = new Map()

/**
 * @param {import('../constants/mobileSoRegistry').MobileSoTypeConfig} config
 */
export function getMobileSoService(config) {
  const key = config.pTranType
  if (!serviceCache.has(key)) {
    serviceCache.set(key, createMobileSoService(config))
  }
  return serviceCache.get(key)
}
