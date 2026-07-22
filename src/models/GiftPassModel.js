/**
 * Gift Pass model — linked to Mobile Sales Order (SONo).
 * Persisted locally until /tTI_GP backend endpoints are available.
 */

export const GIFT_PASS_STORAGE_KEY = 'webreact_gift_passes_v1'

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

let gpLineId = 0
export function newGiftPassLineId() {
  gpLineId += 1
  return `gpline-${Date.now()}-${gpLineId}`
}

export function emptyGiftPassLine(overrides = {}) {
  return {
    _id: newGiftPassLineId(),
    GPNo: 0,
    GPLNo: 0,
    IMCL4Code: 0,
    IMCL4Name: '',
    UnitName: '',
    Qty: 0,
    QtyFOC: 0,
    Remarks: '',
    ...overrides,
  }
}

export function emptyGiftPass(overrides = {}) {
  const now = new Date().toISOString()
  return {
    GPNo: 0,
    GPNoF: '',
    GPDate: now.slice(0, 10),
    SONo: 0,
    SONoF: '',
    MShopCode: 0,
    MShopName: '',
    PrmCodeDist: 0,
    PrmCodeDistName: '',
    StoreCode: 0,
    StoreName: '',
    UName: '',
    MachID: 'WEB',
    ETime: now,
    UID: '',
    Remarks: '',
    IsReprint: false,
    PrnCntr: 0,
    Status: 'Active',
    lines: [],
    history: [],
    ...overrides,
  }
}

export function normalizeGiftPassLine(raw = {}) {
  return emptyGiftPassLine({
    _id: String(pickField(raw, '_id') ?? newGiftPassLineId()),
    GPNo: toNumber(pickField(raw, 'GPNo', 'gpNo')),
    GPLNo: toNumber(pickField(raw, 'GPLNo', 'gplNo')),
    IMCL4Code: toNumber(pickField(raw, 'IMCL4Code', 'imcl4Code')),
    IMCL4Name: String(pickField(raw, 'IMCL4Name', 'imcl4Name') ?? ''),
    UnitName: String(pickField(raw, 'UnitName', 'unitName') ?? ''),
    Qty: toNumber(pickField(raw, 'Qty', 'qty')),
    QtyFOC: toNumber(pickField(raw, 'QtyFOC', 'qtyFOC')),
    Remarks: String(pickField(raw, 'Remarks', 'remarks') ?? ''),
  })
}

export function normalizeGiftPass(raw = {}) {
  const linesRaw = pickField(raw, 'lines', 'Lines') || []
  const historyRaw = pickField(raw, 'history', 'History') || []
  return emptyGiftPass({
    GPNo: toNumber(pickField(raw, 'GPNo', 'gpNo')),
    GPNoF: String(pickField(raw, 'GPNoF', 'gpNoF') ?? ''),
    GPDate: String(pickField(raw, 'GPDate', 'gpDate') ?? '').slice(0, 10),
    SONo: toNumber(pickField(raw, 'SONo', 'soNo')),
    SONoF: String(pickField(raw, 'SONoF', 'soNoF') ?? ''),
    MShopCode: toNumber(pickField(raw, 'MShopCode', 'mShopCode')),
    MShopName: String(pickField(raw, 'MShopName', 'mShopName') ?? ''),
    PrmCodeDist: toNumber(pickField(raw, 'PrmCodeDist', 'prmCodeDist')),
    PrmCodeDistName: String(pickField(raw, 'PrmCodeDistName', 'prmCodeDistName') ?? ''),
    StoreCode: toNumber(pickField(raw, 'StoreCode', 'storeCode')),
    StoreName: String(pickField(raw, 'StoreName', 'storeName') ?? ''),
    UName: String(pickField(raw, 'UName', 'uName') ?? ''),
    MachID: String(pickField(raw, 'MachID', 'machID') ?? 'WEB'),
    ETime: pickField(raw, 'ETime', 'eTime') ?? '',
    UID: String(pickField(raw, 'UID', 'uid') ?? ''),
    Remarks: String(pickField(raw, 'Remarks', 'remarks') ?? ''),
    IsReprint: Boolean(pickField(raw, 'IsReprint', 'isReprint')),
    PrnCntr: toNumber(pickField(raw, 'PrnCntr', 'prnCntr')),
    Status: String(pickField(raw, 'Status', 'status') ?? 'Active'),
    lines: (Array.isArray(linesRaw) ? linesRaw : []).map(normalizeGiftPassLine),
    history: Array.isArray(historyRaw) ? historyRaw : [],
  })
}

/**
 * Seed a gift pass from a sales order header + optional FOC lines.
 */
export function buildGiftPassFromSalesOrder(header, soLines = [], overrides = {}) {
  const focLines = (soLines || [])
    .filter((l) => Number(l.QtyFOC) > 0 || Number(l.Qty) > 0)
    .map((l, index) =>
      emptyGiftPassLine({
        GPLNo: index + 1,
        IMCL4Code: Number(l.IMCL4Code) || 0,
        IMCL4Name: l.IMCL4Name || '',
        UnitName: l.UnitName || '',
        Qty: Number(l.QtyFOC) > 0 ? Number(l.QtyFOC) : Number(l.Qty) || 0,
        QtyFOC: Number(l.QtyFOC) || 0,
      })
    )

  return emptyGiftPass({
    SONo: Number(header?.SONo) || 0,
    SONoF: header?.SONoF || '',
    MShopCode: Number(header?.MShopCode) || 0,
    MShopName: header?.MShopName || '',
    PrmCodeDist: Number(header?.PrmCodeDist) || 0,
    PrmCodeDistName: header?.PrmCodeDistName || '',
    StoreCode: Number(header?.StoreCode) || Number(header?.PrmCodeDivs) || 0,
    StoreName: header?.StoreName || header?.PrmCodeDivsName || '',
    UName: header?.UName || '',
    lines: focLines.length
      ? focLines
      : [emptyGiftPassLine({ GPLNo: 1 })],
    ...overrides,
  })
}

export function formatGiftPassNo(gpNo, soNoF = '') {
  const n = String(gpNo || 0).padStart(6, '0')
  const prefix = (soNoF || 'GP').split('-')[0] || 'GP'
  return `${prefix}-GP-${n}`
}
