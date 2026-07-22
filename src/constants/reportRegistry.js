/**
 * Accounts report modules — one registry entry per ComReport endpoint.
 * Account Ledger and Trial Balance share criteria (FY, date range, currency, account).
 */

/** @typedef {Object} ReportTypeConfig
 * @property {string} slug — URL segment, e.g. account-ledger
 * @property {string} label — full display name
 * @property {string} shortLabel — compact label for toolbar
 * @property {string} menuLabel — sidebar text
 * @property {string} menuDescription
 * @property {string} legacyMenuUrl — MVC murl for MENU_URL_MAP
 * @property {string} filterStorageKey — sessionStorage key for list filters
 * @property {'ACCOUNT_LEDGER' | 'ACCOUNT_TRIAL_BAL'} endpointKey — key in API_ENDPOINTS.COM_REPORT
 */

/** @type {ReportTypeConfig[]} */
export const REPORT_TYPES = [
  {
    slug: 'account-ledger',
    label: 'Account Ledger',
    shortLabel: 'Ledger',
    menuLabel: 'Account Ledger',
    menuDescription: 'GL account ledger report',
    legacyMenuUrl: '/StpAccount/RptAccountLedger',
    filterStorageKey: 'account_ledger_filters',
    endpointKey: 'ACCOUNT_LEDGER',
  },
  {
    slug: 'trial-balance',
    label: 'Trial Balance',
    shortLabel: 'Trial Bal',
    menuLabel: 'Trial Balance',
    menuDescription: 'GL trial balance report',
    legacyMenuUrl: '/StpAccount/RptAccountTrail',
    filterStorageKey: 'trial_balance_filters',
    endpointKey: 'ACCOUNT_TRIAL_BAL',
  },
]

/** @type {Record<string, ReportTypeConfig>} */
export const REPORT_REGISTRY = Object.fromEntries(
  REPORT_TYPES.map((r) => [r.slug, r])
)

/** @type {Record<string, ReportTypeConfig>} */
export const REPORT_BY_ENDPOINT = Object.fromEntries(
  REPORT_TYPES.map((r) => [r.endpointKey, r])
)

/**
 * React routes for a report slug.
 * @param {string} slug
 */
export function getReportRoutes(slug) {
  const base = `/accounts/reports/${slug}`
  return {
    list: base,
  }
}

/**
 * @param {string} slug
 * @returns {ReportTypeConfig|null}
 */
export function getReportBySlug(slug) {
  if (!slug) return null
  return REPORT_REGISTRY[String(slug).toLowerCase()] ?? null
}
