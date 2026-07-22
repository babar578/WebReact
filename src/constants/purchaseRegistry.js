/**
 * Purchase module registry — one configurable module for PCHCR/PCHCA/PRTCR/PRTCA.
 *
 * TTCode (PCH | PRT) identifies purchase vs return.
 * SaleType on save is always DIRECT — see saleTypes.js (CHK_SaleType).
 */

/** @typedef {Object} PurchaseTypeConfig
 * @property {string} pTranType — route key (PCHCR, PCHCA, PRTCR, PRTCA)
 * @property {string} ttCode — PCH | PRT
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

/** @type {PurchaseTypeConfig[]} */
export const PURCHASE_TYPES = [
  {
    pTranType: 'PCHCR',
    ttCode: 'PCH',
    isCash: false,
    isReturn: false,
    label: 'Purchase Invoice (Credit)',
    shortLabel: 'PCH Credit',
    menuLabel: 'PCHCR - Purchase Invoice Credit',
    menuDescription: 'Credit purchase invoice',
    legacyMenuUrl: '/Purchase/PgPurchaseGrid/PCHCR',
    defaultSpInvNoF: 'PCH-0000-000000',
    filterStorageKey: 'purchase_pchcr_filters',
  },
  {
    pTranType: 'PCHCA',
    ttCode: 'PCH',
    isCash: true,
    isReturn: false,
    label: 'Purchase Invoice (Cash)',
    shortLabel: 'PCH Cash',
    menuLabel: 'PCHCA - Purchase Invoice Cash',
    menuDescription: 'Cash purchase invoice',
    legacyMenuUrl: '/Purchase/PgPurchaseGrid/PCHCA',
    defaultSpInvNoF: 'PCH-0000-000000',
    filterStorageKey: 'purchase_pchca_filters',
  },
  {
    pTranType: 'PRTCR',
    ttCode: 'PRT',
    isCash: false,
    isReturn: true,
    label: 'Purchase Return (Credit)',
    shortLabel: 'PRT Credit',
    menuLabel: 'PRTCR - Purchase Return Credit',
    menuDescription: 'Credit purchase return',
    legacyMenuUrl: '/Purchase/PgPurchaseGrid/PRTCR',
    defaultSpInvNoF: 'PRT-0000-000000',
    filterStorageKey: 'purchase_prtcr_filters',
  },
  {
    pTranType: 'PRTCA',
    ttCode: 'PRT',
    isCash: true,
    isReturn: true,
    label: 'Purchase Return (Cash)',
    shortLabel: 'PRT Cash',
    menuLabel: 'PRTCA - Purchase Return Cash',
    menuDescription: 'Cash purchase return',
    legacyMenuUrl: '/Purchase/PgPurchaseGrid/PRTCA',
    defaultSpInvNoF: 'PRT-0000-000000',
    filterStorageKey: 'purchase_prtca_filters',
  },
]

/** @type {Record<string, PurchaseTypeConfig>} */
export const PURCHASE_REGISTRY = Object.fromEntries(
  PURCHASE_TYPES.map((p) => [p.pTranType, p])
)

/**
 * React routes for a purchase transaction type.
 * @param {string} pTranType
 */
export function getPurchaseRoutes(pTranType) {
  const base = `/purchase/${pTranType}`
  return {
    list: base,
    add: `${base}/add`,
    addFromSource: (spNo) => `${base}/add/${encodeURIComponent(spNo)}`,
    addFromSourcePattern: `${base}/add/:pMastSpNo`,
    edit: (spInvNo) => `${base}/edit/${encodeURIComponent(spInvNo)}`,
    editPattern: `${base}/edit/:spInvNo`,
    admin: `/purchase/admin/${pTranType}`,
  }
}

/**
 * @param {string} pTranType
 * @returns {PurchaseTypeConfig|null}
 */
export function getPurchaseByTranType(pTranType) {
  if (!pTranType) return null
  return PURCHASE_REGISTRY[String(pTranType).toUpperCase()] ?? null
}

/**
 * Client-side list filter for a purchase type.
 * @param {PurchaseTypeConfig} config
 * @param {object} row
 */
export function matchesPurchaseType(config, row) {
  const tt = (row.TTCode || row.ttCode || '').toUpperCase()
  const isCash = Boolean(row.IsCash ?? row.isCash)
  return tt === config.ttCode && isCash === config.isCash
}
