/**
 * Mobile Sales Order model — MdltTI_SOM header + MdltTI_SOD detail.
 * API returns flat header+line rows from GET /tTI_SO/GettTI_SOAsync.
 */

export const DEFAULT_SO_TT_CODE = 'SOM'
export const DEFAULT_SO_NO_F = 'SOM-0000-000000'
export const BASE_CURRENCY_CODE = 1

function pickField(raw, ...keys) {
  for (const key of keys) {
    if (raw?.[key] !== undefined && raw?.[key] !== null) return raw[key]
  }
  return undefined
}

function toNumber(value, fallback = 0) {
  const n = Number(value)
  return Number.isFinite(n) ? n : fallback
}

function toBool(value) {
  if (typeof value === 'boolean') return value
  if (value === 1 || value === '1' || value === 'true' || value === 'True') return true
  return false
}

function toApiDateTime(value) {
  if (!value) return new Date().toISOString().slice(0, 19)
  const str = String(value)
  if (str.includes('T')) return str.slice(0, 19)
  return `${str.slice(0, 10)}T00:00:00`
}

let lineIdCounter = 0

export function newSoLineId() {
  lineIdCounter += 1
  return `soline-${Date.now()}-${lineIdCounter}`
}

/** Empty detail line */
export function emptyMobileSoLine(overrides = {}) {
  return {
    _id: newSoLineId(),
    SONo: 0,
    SOLNo: 0,
    IMCL4Code: 0,
    IMCL4Name: '',
    IMCL4Desc: '',
    UnitName: '',
    IsFracQtyAllow: false,
    IsSrNoRequired: false,
    Qty: 0,
    QtyFOC: 0,
    QtyCleared: 0,
    Rate: 0,
    xAmtGross: 0,
    xRateBase: 0,
    xAmtGrossBase: 0,
    DiscAmt: 0,
    ...overrides,
  }
}

/**
 * Empty header for create / defaults.
 * @param {import('../constants/mobileSoRegistry').MobileSoTypeConfig} [config]
 */
export function emptyMobileSoHeader(config, overrides = {}) {
  return {
    SONo: 0,
    SONoF: config?.defaultSoNoF || DEFAULT_SO_NO_F,
    SONoFa: '',
    SONoFb: '',
    SODate: new Date().toISOString(),
    TTCode: config?.ttCode || DEFAULT_SO_TT_CODE,
    TTName: config?.label || 'Mobile Sales Order',
    CurCodeDflt: BASE_CURRENCY_CODE,
    CurNameDflt: '',
    CurAbbrDflt: '',
    CurCode: BASE_CURRENCY_CODE,
    CurName: '',
    CurAbbr: '',
    ExRate: 1,
    MShopCode: 0,
    MShopName: '',
    MShopNameAlt: '',
    PrmCodeArea: 0,
    PrmCodeAreaName: '',
    PrmCodeZone: 0,
    PrmCodeZoneName: '',
    PrmCodeTerr: 0,
    PrmCodeTerrName: '',
    PrmCodeDist: 0,
    PrmCodeDistName: '',
    PrmCodeDivs: 0,
    PrmCodeDivsName: '',
    PrmCodeChnl: 0,
    PrmCodeChnlName: '',
    PrmCodeSchn: 0,
    PrmCodeSchnName: '',
    StoreCode: 0,
    StoreName: '',
    Longitude: 0,
    Latitude: 0,
    Remarks: '',
    IsLocked: false,
    PrnCntr: 0,
    UName: '',
    MachID: '',
    ETime: '',
    UID: '',
    QtyTotal: 0,
    xAmtGrossTotal: 0,
    LineCount: 0,
    ...overrides,
  }
}

/**
 * Normalize a flat API row into a detail line.
 * @param {object} raw
 */
export function normalizeMobileSoLine(raw = {}) {
  return emptyMobileSoLine({
    _id: newSoLineId(),
    SONo: toNumber(pickField(raw, 'SONo', 'soNo')),
    SOLNo: toNumber(pickField(raw, 'SOLNo', 'solNo')),
    IMCL4Code: toNumber(pickField(raw, 'IMCL4Code', 'imcl4Code')),
    IMCL4Name: String(pickField(raw, 'IMCL4Name', 'imcl4Name') ?? ''),
    IMCL4Desc: String(pickField(raw, 'IMCL4Desc', 'imcl4Desc') ?? ''),
    UnitName: String(pickField(raw, 'UnitName', 'unitName') ?? ''),
    IsFracQtyAllow: toBool(pickField(raw, 'IsFracQtyAllow', 'isFracQtyAllow')),
    IsSrNoRequired: toBool(pickField(raw, 'IsSrNoRequired', 'isSrNoRequired')),
    Qty: toNumber(pickField(raw, 'Qty', 'qty')),
    QtyFOC: toNumber(pickField(raw, 'QtyFOC', 'qtyFOC', 'QtyFoc')),
    QtyCleared: toNumber(pickField(raw, 'QtyCleared', 'qtyCleared')),
    Rate: toNumber(pickField(raw, 'Rate', 'rate')),
    xAmtGross: toNumber(pickField(raw, 'xAmtGross', 'XAmtGross')),
    xRateBase: toNumber(pickField(raw, 'xRateBase', 'XRateBase')),
    xAmtGrossBase: toNumber(pickField(raw, 'xAmtGrossBase', 'XAmtGrossBase')),
    DiscAmt: toNumber(pickField(raw, 'DiscAmt', 'discAmt')),
  })
}

/**
 * Normalize header fields from a flat API row.
 * @param {object} raw
 * @param {import('../constants/mobileSoRegistry').MobileSoTypeConfig} [config]
 */
export function normalizeMobileSoHeader(raw = {}, config) {
  return emptyMobileSoHeader(config, {
    SONo: toNumber(pickField(raw, 'SONo', 'soNo')),
    SONoF: String(pickField(raw, 'SONoF', 'soNoF') ?? config?.defaultSoNoF ?? DEFAULT_SO_NO_F),
    SONoFa: String(pickField(raw, 'SONoFa', 'soNoFa') ?? ''),
    SONoFb: String(pickField(raw, 'SONoFb', 'soNoFb') ?? ''),
    SODate: pickField(raw, 'SODate', 'soDate') ?? '',
    TTCode: String(pickField(raw, 'TTCode', 'ttCode') ?? config?.ttCode ?? DEFAULT_SO_TT_CODE),
    TTName: String(pickField(raw, 'TTName', 'ttName') ?? config?.label ?? ''),
    CurCodeDflt: toNumber(pickField(raw, 'CurCodeDflt', 'curCodeDflt'), BASE_CURRENCY_CODE),
    CurNameDflt: String(pickField(raw, 'CurNameDflt', 'curNameDflt') ?? ''),
    CurAbbrDflt: String(pickField(raw, 'CurAbbrDflt', 'curAbbrDflt') ?? ''),
    CurCode: toNumber(pickField(raw, 'CurCode', 'curCode'), BASE_CURRENCY_CODE),
    CurName: String(pickField(raw, 'CurName', 'curName') ?? ''),
    CurAbbr: String(pickField(raw, 'CurAbbr', 'curAbbr') ?? ''),
    ExRate: toNumber(pickField(raw, 'ExRate', 'exRate'), 1),
    MShopCode: toNumber(pickField(raw, 'MShopCode', 'mShopCode')),
    MShopName: String(pickField(raw, 'MShopName', 'mShopName') ?? ''),
    MShopNameAlt: String(pickField(raw, 'MShopNameAlt', 'mShopNameAlt') ?? ''),
    PrmCodeArea: toNumber(pickField(raw, 'PrmCodeArea', 'prmCodeArea')),
    PrmCodeAreaName: String(pickField(raw, 'PrmCodeAreaName', 'prmCodeAreaName') ?? ''),
    PrmCodeZone: toNumber(pickField(raw, 'PrmCodeZone', 'prmCodeZone')),
    PrmCodeZoneName: String(pickField(raw, 'PrmCodeZoneName', 'prmCodeZoneName') ?? ''),
    PrmCodeTerr: toNumber(pickField(raw, 'PrmCodeTerr', 'prmCodeTerr')),
    PrmCodeTerrName: String(pickField(raw, 'PrmCodeTerrName', 'prmCodeTerrName') ?? ''),
    PrmCodeDist: toNumber(pickField(raw, 'PrmCodeDist', 'prmCodeDist')),
    PrmCodeDistName: String(pickField(raw, 'PrmCodeDistName', 'prmCodeDistName') ?? ''),
    PrmCodeDivs: toNumber(pickField(raw, 'PrmCodeDivs', 'prmCodeDivs')),
    PrmCodeDivsName: String(pickField(raw, 'PrmCodeDivsName', 'prmCodeDivsName') ?? ''),
    PrmCodeChnl: toNumber(pickField(raw, 'PrmCodeChnl', 'prmCodeChnl')),
    PrmCodeChnlName: String(pickField(raw, 'PrmCodeChnlName', 'prmCodeChnlName') ?? ''),
    PrmCodeSchn: toNumber(pickField(raw, 'PrmCodeSchn', 'prmCodeSchn')),
    PrmCodeSchnName: String(pickField(raw, 'PrmCodeSchnName', 'prmCodeSchnName') ?? ''),
    StoreCode: toNumber(pickField(raw, 'StoreCode', 'storeCode')),
    StoreName: String(pickField(raw, 'StoreName', 'storeName') ?? ''),
    Longitude: toNumber(pickField(raw, 'Longitude', 'longitude')),
    Latitude: toNumber(pickField(raw, 'Latitude', 'latitude')),
    Remarks: String(pickField(raw, 'Remarks', 'remarks') ?? ''),
    IsLocked: toBool(pickField(raw, 'IsLocked', 'isLocked')),
    PrnCntr: toNumber(pickField(raw, 'PrnCntr', 'prnCntr')),
    UName: String(pickField(raw, 'UName', 'uName') ?? ''),
    MachID: String(pickField(raw, 'MachID', 'machID', 'MachId') ?? ''),
    ETime: pickField(raw, 'ETime', 'eTime') ?? '',
    UID: String(pickField(raw, 'UID', 'uid') ?? ''),
  })
}

/**
 * Aggregate flat detail rows into distinct order headers with totals.
 * @param {object[]} flatRows
 * @param {import('../constants/mobileSoRegistry').MobileSoTypeConfig} [config]
 */
export function aggregateMobileSoHeaders(flatRows, config) {
  const map = new Map()

  for (const raw of flatRows || []) {
    const header = normalizeMobileSoHeader(raw, config)
    const soNo = Number(header.SONo)
    if (!soNo) continue

    const line = normalizeMobileSoLine(raw)
    const existing = map.get(soNo)

    if (!existing) {
      map.set(soNo, {
        ...header,
        QtyTotal: toNumber(line.Qty) + toNumber(line.QtyFOC),
        xAmtGrossTotal: toNumber(line.xAmtGross),
        LineCount: Number(line.SOLNo) > 0 || Number(line.IMCL4Code) > 0 ? 1 : 0,
      })
      continue
    }

    if (Number(line.SOLNo) > 0 || Number(line.IMCL4Code) > 0) {
      existing.QtyTotal += toNumber(line.Qty) + toNumber(line.QtyFOC)
      existing.xAmtGrossTotal += toNumber(line.xAmtGross)
      existing.LineCount += 1
    }
  }

  return [...map.values()].sort((a, b) => {
    const da = String(a.SODate ?? '')
    const db = String(b.SODate ?? '')
    if (da < db) return 1
    if (da > db) return -1
    return Number(b.SONo) - Number(a.SONo)
  })
}

/**
 * Split flat rows for one SO into header + lines.
 * @param {object[]} flatRows
 * @param {number} soNo
 * @param {import('../constants/mobileSoRegistry').MobileSoTypeConfig} [config]
 */
export function splitMobileSoHeaderAndLines(flatRows, soNo, config) {
  const no = Number(soNo)
  const rows = (flatRows || []).filter((r) => toNumber(pickField(r, 'SONo', 'soNo')) === no)
  if (!rows.length) return null

  const header = normalizeMobileSoHeader(rows[0], config)
  const lines = rows
    .map((r) => normalizeMobileSoLine(r))
    .filter((l) => Number(l.SOLNo) > 0 || Number(l.IMCL4Code) > 0)
    .sort((a, b) => (a.SOLNo || 0) - (b.SOLNo || 0))

  header.QtyTotal = lines.reduce((s, l) => s + toNumber(l.Qty) + toNumber(l.QtyFOC), 0)
  header.xAmtGrossTotal = lines.reduce((s, l) => s + toNumber(l.xAmtGross), 0)
  header.LineCount = lines.length

  return { header, lines }
}

/**
 * Map UI header → API MdltTI_SOM (camelCase body used by ASP.NET).
 */
export function toMdltTI_SOM(header, config, { audit = {}, xmlVrDetl = '' } = {}) {
  return {
    soNo: toNumber(header.SONo),
    soNoF: header.SONoF || config?.defaultSoNoF || DEFAULT_SO_NO_F,
    soNoFa: header.SONoFa || '',
    soNoFb: header.SONoFb || '',
    soDate: toApiDateTime(header.SODate),
    ttCode: header.TTCode || config?.ttCode || DEFAULT_SO_TT_CODE,
    ttName: header.TTName || config?.label || '',
    curCodeDflt: toNumber(header.CurCodeDflt, BASE_CURRENCY_CODE),
    curCode: toNumber(header.CurCode, BASE_CURRENCY_CODE),
    curName: header.CurName || '',
    curAbbr: header.CurAbbr || '',
    exRate: toNumber(header.ExRate, 1),
    mShopCode: toNumber(header.MShopCode),
    mShopName: header.MShopName || '',
    mShopNameAlt: header.MShopNameAlt || '',
    prmCodeArea: toNumber(header.PrmCodeArea),
    prmCodeZone: toNumber(header.PrmCodeZone),
    prmCodeTerr: toNumber(header.PrmCodeTerr),
    prmCodeDist: toNumber(header.PrmCodeDist),
    prmCodeDivs: toNumber(header.PrmCodeDivs),
    prmCodeChnl: toNumber(header.PrmCodeChnl),
    prmCodeSchn: toNumber(header.PrmCodeSchn),
    longitude: toNumber(header.Longitude),
    latitude: toNumber(header.Latitude),
    remarks: header.Remarks || '',
    isLocked: Boolean(header.IsLocked),
    prnCntr: toNumber(header.PrnCntr),
    uName: audit.uName || header.UName || '',
    machID: audit.machID || header.MachID || 'WEB',
    eTime: toApiDateTime(header.ETime || new Date().toISOString()),
    uid: header.UID || undefined,
    xmlVrDetl,
  }
}

export function getMobileSoRowStatusClass(row) {
  if (row?.IsLocked) return 'ajv-list-table__row--partial'
  return 'ajv-list-table__row--draft'
}

/**
 * Mobile audit fields for detail panel.
 */
export function getMobileTrackingInfo(header) {
  if (!header) return null
  return {
    MachID: header.MachID || '',
    UName: header.UName || '',
    Latitude: header.Latitude,
    Longitude: header.Longitude,
    ETime: header.ETime || '',
    UID: header.UID || '',
    IsLocked: Boolean(header.IsLocked),
    PrnCntr: header.PrnCntr || 0,
  }
}

/**
 * Build PrmCode → PrmName lookup from tST_Prms list.
 * @param {Array<{ PrmCode?: number, PrmName?: string }>} parameters
 * @returns {Map<number, string>}
 */
export function buildParameterNameMap(parameters = []) {
  const map = new Map()
  for (const p of parameters || []) {
    const code = Number(p.PrmCode ?? p.prmCode)
    const name = String(p.PrmName ?? p.prmName ?? '').trim()
    if (code > 0 && name) map.set(code, name)
  }
  return map
}

/**
 * Resolve a single parameter name from code (never returns the raw ID).
 * @param {number|string} code
 * @param {Map<number, string>|Record<number, string>} nameMap
 * @param {string} [existingName]
 */
export function resolveParameterName(code, nameMap, existingName = '') {
  const existing = String(existingName || '').trim()
  if (existing) return existing

  const n = Number(code)
  if (!n) return ''

  if (nameMap instanceof Map) return nameMap.get(n) || ''
  if (nameMap && typeof nameMap === 'object') return nameMap[n] || nameMap[String(n)] || ''
  return ''
}

/**
 * SO API returns parameter IDs only (PrmCodeArea/Zone/Terr/Dist/Divs/Chnl/Schn).
 * Names come from Top Parameters API — GET /tST_Prms/GettST_PrmsAsync.
 *
 * @param {object} header
 * @param {Array|{ get?: Function }|Map} parametersOrMap — full prm list or Map
 */
export function enrichMobileSoHeaderWithParameterNames(header, parametersOrMap) {
  if (!header) return header

  const nameMap =
    parametersOrMap instanceof Map
      ? parametersOrMap
      : buildParameterNameMap(Array.isArray(parametersOrMap) ? parametersOrMap : [])

  return {
    ...header,
    PrmCodeAreaName: resolveParameterName(header.PrmCodeArea, nameMap, header.PrmCodeAreaName),
    PrmCodeZoneName: resolveParameterName(header.PrmCodeZone, nameMap, header.PrmCodeZoneName),
    PrmCodeTerrName: resolveParameterName(header.PrmCodeTerr, nameMap, header.PrmCodeTerrName),
    PrmCodeDistName: resolveParameterName(header.PrmCodeDist, nameMap, header.PrmCodeDistName),
    PrmCodeDivsName: resolveParameterName(header.PrmCodeDivs, nameMap, header.PrmCodeDivsName),
    PrmCodeChnlName: resolveParameterName(header.PrmCodeChnl, nameMap, header.PrmCodeChnlName),
    PrmCodeSchnName: resolveParameterName(header.PrmCodeSchn, nameMap, header.PrmCodeSchnName),
  }
}

/**
 * Display helper — prefer resolved name; never show bare parameter ID.
 */
export function formatParameterDisplay(name, code) {
  const label = String(name || '').trim()
  if (label) return label
  return Number(code) > 0 ? '' : ''
}

/**
 * ERP integration mapping — prepare mobile SO for future invoice / inventory flow
 * without duplicating document logic. Returns a stable processing DTO.
 */
export function mapMobileSoToErpFlow(header, lines = []) {
  return {
    source: 'MOBILE_SO',
    documentType: 'SOM',
    soNo: Number(header?.SONo) || 0,
    soNoF: header?.SONoF || '',
    soDate: header?.SODate || '',
    distributor: {
      code: Number(header?.PrmCodeDist) || 0,
      name: header?.PrmCodeDistName || '',
    },
    warehouse: {
      code: Number(header?.StoreCode) || 0,
      name: header?.StoreName || '',
    },
    division: {
      code: Number(header?.PrmCodeDivs) || 0,
      name: header?.PrmCodeDivsName || '',
    },
    shop: {
      code: Number(header?.MShopCode) || 0,
      name: header?.MShopName || '',
      nameAlt: header?.MShopNameAlt || '',
    },
    salesman: header?.UName || '',
    currency: {
      code: Number(header?.CurCode) || BASE_CURRENCY_CODE,
      name: header?.CurName || '',
      abbr: header?.CurAbbr || '',
      exRate: Number(header?.ExRate) || 1,
    },
    geography: {
      areaCode: Number(header?.PrmCodeArea) || 0,
      areaName: header?.PrmCodeAreaName || '',
      zoneCode: Number(header?.PrmCodeZone) || 0,
      zoneName: header?.PrmCodeZoneName || '',
      territoryCode: Number(header?.PrmCodeTerr) || 0,
      territoryName: header?.PrmCodeTerrName || '',
      channelCode: Number(header?.PrmCodeChnl) || 0,
      channelName: header?.PrmCodeChnlName || '',
      schemeCode: Number(header?.PrmCodeSchn) || 0,
      schemeName: header?.PrmCodeSchnName || '',
    },
    totals: {
      qty: Number(header?.QtyTotal) || 0,
      grossAmount: Number(header?.xAmtGrossTotal) || 0,
      lineCount: Number(header?.LineCount) || lines.length,
    },
    lines: (lines || []).map((l) => ({
      lineNo: Number(l.SOLNo) || 0,
      itemCode: Number(l.IMCL4Code) || 0,
      itemName: l.IMCL4Name || '',
      unit: l.UnitName || '',
      qty: Number(l.Qty) || 0,
      qtyFoc: Number(l.QtyFOC) || 0,
      qtyCleared: Number(l.QtyCleared) || 0,
      rate: Number(l.Rate) || 0,
      grossAmount: Number(l.xAmtGross) || 0,
      discount: Number(l.DiscAmt) || 0,
      baseRate: Number(l.xRateBase) || 0,
      baseAmount: Number(l.xAmtGrossBase) || 0,
    })),
    /** Reserved for future invoice generation from this SO */
    invoiceReady: Boolean(header?.IsLocked),
    giftPassEligible: true,
    inventoryReserveEligible: Boolean(header?.IsLocked),
  }
}
