/**
 * General-ledger voucher modules — one registry entry per TTCode.
 * AJV is the master reference; BPV/BRV/CPV/CRV/OJV share the same UI and APIs.
 */

/** @typedef {Object} VoucherTypeConfig
 * @property {string} ttCode
 * @property {string} slug — URL segment, e.g. ajv, bpv
 * @property {string} label — full name, e.g. Bank Payment Voucher
 * @property {string} printTitle — title on RptAJVrs-style printout
 * @property {string} shortLabel — TT code display
 * @property {string} menuLabel — sidebar text
 * @property {string} menuDescription
 * @property {string} legacyMenuUrl — MVC murl for MENU_URL_MAP
 * @property {string} defaultVrNoF
 * @property {string} filterStorageKey — sessionStorage key for list filters
 */

/** @type {VoucherTypeConfig[]} */
export const VOUCHER_TYPES = [
  {
    ttCode: 'AJV',
    slug: 'ajv',
    label: 'Journal Voucher',
    printTitle: 'Journal Vouchers',
    shortLabel: 'AJV',
    menuLabel: 'AJV - Journal Voucher',
    menuDescription: 'Adjustment Journal Voucher',
    legacyMenuUrl: '/Accounts/AJV',
    defaultVrNoF: 'AJV-0000-000000',
    filterStorageKey: 'ajv_list_filters',
  },
  {
    ttCode: 'BPV',
    slug: 'bpv',
    label: 'Bank Payment Voucher',
    printTitle: 'Bank Payment Vouchers',
    shortLabel: 'BPV',
    menuLabel: 'BPV - Bank Payment Voucher',
    menuDescription: 'Bank Payment Voucher',
    legacyMenuUrl: '/Accounts/AccountAJVGrid/BPV',
    defaultVrNoF: 'BPV-0000-000000',
    filterStorageKey: 'bpv_list_filters',
  },
  {
    ttCode: 'BRV',
    slug: 'brv',
    label: 'Bank Receipt Voucher',
    printTitle: 'Bank Receipt Vouchers',
    shortLabel: 'BRV',
    menuLabel: 'BRV - Bank Receipt Voucher',
    menuDescription: 'Bank Receipt Voucher',
    legacyMenuUrl: '/Accounts/AccountAJVGrid/BRV',
    defaultVrNoF: 'BRV-0000-000000',
    filterStorageKey: 'brv_list_filters',
  },
  {
    ttCode: 'CPV',
    slug: 'cpv',
    label: 'Cash Payment Voucher',
    printTitle: 'Cash Payment Vouchers',
    shortLabel: 'CPV',
    menuLabel: 'CPV - Cash Payment Voucher',
    menuDescription: 'Cash Payment Voucher',
    legacyMenuUrl: '/Accounts/AccountAJVGrid/CPV',
    defaultVrNoF: 'CPV-0000-000000',
    filterStorageKey: 'cpv_list_filters',
  },
  {
    ttCode: 'CRV',
    slug: 'crv',
    label: 'Cash Receipt Voucher',
    printTitle: 'Cash Receipt Vouchers',
    shortLabel: 'CRV',
    menuLabel: 'CRV - Cash Receipt Voucher',
    menuDescription: 'Cash Receipt Voucher',
    legacyMenuUrl: '/Accounts/AccountAJVGrid/CRV',
    defaultVrNoF: 'CRV-0000-000000',
    filterStorageKey: 'crv_list_filters',
  },
  {
    ttCode: 'OJV',
    slug: 'ojv',
    label: 'Other Journal Voucher',
    printTitle: 'Other Journal Vouchers',
    shortLabel: 'OJV',
    menuLabel: 'OJV - Other Journal Voucher',
    menuDescription: 'Other Journal Voucher',
    legacyMenuUrl: '/Accounts/AccountAJVGrid/OJV',
    defaultVrNoF: 'OJV-0000-000000',
    filterStorageKey: 'ojv_list_filters',
  },
]

/** @type {Record<string, VoucherTypeConfig>} */
export const VOUCHER_REGISTRY = Object.fromEntries(
  VOUCHER_TYPES.map((v) => [v.ttCode, v])
)

/** @type {Record<string, VoucherTypeConfig>} */
export const VOUCHER_BY_SLUG = Object.fromEntries(
  VOUCHER_TYPES.map((v) => [v.slug, v])
)

/**
 * React routes for a voucher slug.
 * @param {string} slug
 */
export function getVoucherRoutes(slug) {
  const base = `/accounts/${slug}`
  return {
    list: base,
    create: `${base}/new`,
    edit: (vrNo) => `${base}/edit/${encodeURIComponent(vrNo)}`,
    editPattern: `${base}/edit/:vrNo`,
    editLegacy: `${base}/:vrNo/edit`,
  }
}

/**
 * @param {string} slug
 * @returns {VoucherTypeConfig|null}
 */
export function getVoucherBySlug(slug) {
  if (!slug) return null
  return VOUCHER_BY_SLUG[String(slug).toLowerCase()] ?? null
}

/**
 * @param {string} ttCode
 * @returns {VoucherTypeConfig|null}
 */
export function getVoucherByTtCode(ttCode) {
  if (!ttCode) return null
  return VOUCHER_REGISTRY[String(ttCode).toUpperCase()] ?? null
}
