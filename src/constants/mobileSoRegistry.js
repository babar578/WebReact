/**
 * Mobile Sales Order registry — orders created from the Mobile SFA app.
 * Backend: /tTI_SO/*  (TTCode SOM by default)
 */

/** @typedef {Object} MobileSoTypeConfig
 * @property {string} pTranType — route key (SOM)
 * @property {string} ttCode
 * @property {string} label
 * @property {string} shortLabel
 * @property {string} menuLabel
 * @property {string} menuDescription
 * @property {string} legacyMenuUrl
 * @property {string} defaultSoNoF
 * @property {string} filterStorageKey
 */

/** @type {MobileSoTypeConfig[]} */
export const MOBILE_SO_TYPES = [
  {
    pTranType: 'SOM',
    ttCode: 'SOM',
    label: 'Mobile Sales Order',
    shortLabel: 'SOM',
    menuLabel: 'SOM - Mobile Sales Order',
    menuDescription: 'Sales orders created from the mobile application',
    legacyMenuUrl: '/Mobile/PgSalesOrderGrid/SOM',
    defaultSoNoF: 'SOM-0000-000000',
    filterStorageKey: 'mobile_so_som_filters',
  },
]

/** @type {Record<string, MobileSoTypeConfig>} */
export const MOBILE_SO_REGISTRY = Object.fromEntries(
  MOBILE_SO_TYPES.map((t) => [t.pTranType, t])
)

/**
 * @param {string} pTranType
 */
export function getMobileSoRoutes(pTranType) {
  const base = `/mobile-so/${pTranType}`
  return {
    list: base,
    detail: (soNo) => `${base}/view/${encodeURIComponent(soNo)}`,
    detailPattern: `${base}/view/:soNo`,
    giftPassCreate: (soNo) => `${base}/view/${encodeURIComponent(soNo)}/gift-pass/new`,
    giftPassView: (soNo, gpNo) =>
      `${base}/view/${encodeURIComponent(soNo)}/gift-pass/${encodeURIComponent(gpNo)}`,
    giftPassViewPattern: `${base}/view/:soNo/gift-pass/:gpNo`,
    giftPassCreatePattern: `${base}/view/:soNo/gift-pass/new`,
  }
}

/**
 * @param {string} pTranType
 * @returns {MobileSoTypeConfig|null}
 */
export function getMobileSoByTranType(pTranType) {
  if (!pTranType) return null
  return MOBILE_SO_REGISTRY[String(pTranType).toUpperCase()] ?? null
}

/**
 * @param {MobileSoTypeConfig} config
 * @param {object} row
 */
export function matchesMobileSoType(config, row) {
  const tt = (row.TTCode || row.ttCode || '').toUpperCase()
  if (!tt) return true
  return tt === String(config.ttCode).toUpperCase()
}
