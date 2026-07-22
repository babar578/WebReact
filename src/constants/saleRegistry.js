/**
 * Sale module registry — one configurable module for SLECR/SLECA/SRTCR/SRTCA.
 *
 * TTCode (SLE | SRT) identifies sale vs return.
 * SaleType on save is SHOPS or ECOM — see saleTypes.js (CHK_SaleType).
 */

/** @typedef {Object} SaleTypeConfig
 * @property {string} pTranType — route key (SLECR, SLECA, SRTCR, SRTCA)
 * @property {string} ttCode — SLE | SRT
 * @property {boolean} isCash
 * @property {boolean} isReturn
 * @property {string} label
 * @property {string} shortLabel
 * @property {string} menuLabel
 * @property {string} menuDescription
 * @property {string} legacyMenuUrl
 * @property {string} defaultSpInvNoF
 * @property {string} filterStorageKey
 */

/** @type {SaleTypeConfig[]} */
export const SALE_TYPES = [
  {
    pTranType: 'SLECR',
    ttCode: 'SLE',
    isCash: false,
    isReturn: false,
    label: 'Sales Invoice (Credit)',
    shortLabel: 'SLE Credit',
    menuLabel: 'SLECR - Sales Invoice Credit',
    menuDescription: 'Credit sales invoice',
    legacyMenuUrl: '/Sale/PgSaleGrid/SLECR',
    defaultSpInvNoF: 'SLE-0000-000000',
    filterStorageKey: 'sale_slecr_filters',
  },
  {
    pTranType: 'SLECA',
    ttCode: 'SLE',
    isCash: true,
    isReturn: false,
    label: 'Sales Invoice (Cash)',
    shortLabel: 'SLE Cash',
    menuLabel: 'SLECA - Sales Invoice Cash',
    menuDescription: 'Cash sales invoice',
    legacyMenuUrl: '/Sale/PgSaleGrid/SLECA',
    defaultSpInvNoF: 'SLE-0000-000000',
    filterStorageKey: 'sale_sleca_filters',
  },
  {
    pTranType: 'SRTCR',
    ttCode: 'SRT',
    isCash: false,
    isReturn: true,
    label: 'Sales Return (Credit)',
    shortLabel: 'SRT Credit',
    menuLabel: 'SRTCR - Sales Return Credit',
    menuDescription: 'Credit sales return',
    legacyMenuUrl: '/Sale/PgSaleGrid/SRTCR',
    defaultSpInvNoF: 'SRT-0000-000000',
    filterStorageKey: 'sale_srtcr_filters',
  },
  {
    pTranType: 'SRTCA',
    ttCode: 'SRT',
    isCash: true,
    isReturn: true,
    label: 'Sales Return (Cash)',
    shortLabel: 'SRT Cash',
    menuLabel: 'SRTCA - Sales Return Cash',
    menuDescription: 'Cash sales return',
    legacyMenuUrl: '/Sale/PgSaleGrid/SRTCA',
    defaultSpInvNoF: 'SRT-0000-000000',
    filterStorageKey: 'sale_srtca_filters',
  },
]

/** @type {Record<string, SaleTypeConfig>} */
export const SALE_REGISTRY = Object.fromEntries(SALE_TYPES.map((s) => [s.pTranType, s]))

/**
 * @param {string} pTranType
 */
export function getSaleRoutes(pTranType) {
  const base = `/sale/${pTranType}`
  return {
    list: base,
    add: `${base}/add`,
    addFromSource: (spNo) => `${base}/add/${encodeURIComponent(spNo)}`,
    addFromSourcePattern: `${base}/add/:pMastSpNo`,
    edit: (spInvNo) => `${base}/edit/${encodeURIComponent(spInvNo)}`,
    editPattern: `${base}/edit/:spInvNo`,
    pos: `${base}/pos`,
  }
}

/**
 * @param {string} pTranType
 * @returns {SaleTypeConfig|null}
 */
export function getSaleByTranType(pTranType) {
  if (!pTranType) return null
  return SALE_REGISTRY[String(pTranType).toUpperCase()] ?? null
}

/**
 * Client-side list filter for a sale type.
 * @param {SaleTypeConfig} config
 * @param {object} row
 */
export function matchesSaleType(config, row) {
  const tt = (row.TTCode || row.ttCode || '').toUpperCase()
  const isCash = Boolean(row.IsCash ?? row.isCash)
  return tt === config.ttCode && isCash === config.isCash
}
