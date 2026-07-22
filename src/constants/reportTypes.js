/**
 * Report menu route resolution — legacy MVC murl → React report route.
 */

import { REPORT_TYPES, getReportRoutes } from './reportRegistry'

export const REPORT_SLUG_ROUTES = Object.fromEntries(
  REPORT_TYPES.map((r) => [r.slug, getReportRoutes(r.slug).list])
)

export function routeForReportSlug(slug) {
  if (!slug) return null
  return REPORT_SLUG_ROUTES[String(slug).toLowerCase()] ?? null
}

/**
 * Resolve legacy Accounts report menu paths.
 * @param {string} path
 * @returns {string|null}
 */
export function resolveReportMenuPath(path) {
  if (!path?.trim()) return null

  const normalized = path.startsWith('/') ? path : `/${path}`

  const ledgerMatch = normalized.match(/^\/Accounts\/PgAccountLedgerRpt\s*$/i)
  if (ledgerMatch) return getReportRoutes('account-ledger').list

  const trialMatch = normalized.match(/^\/Accounts\/PgAccountTrailBalRpt\s*$/i)
  if (trialMatch) return getReportRoutes('trial-balance').list

  const stpLedgerMatch = normalized.match(/^\/StpAccount\/RptAccountLedger(?:Rpt|Report)?\s*$/i)
  if (stpLedgerMatch) return getReportRoutes('account-ledger').list

  const stpTrialMatch = normalized.match(
    /^\/StpAccount\/Rpt(?:Account)?(?:Trail|Trial)(?:Bal(?:ance)?)?(?:Rpt|Report)?\s*$/i
  )
  if (stpTrialMatch) return getReportRoutes('trial-balance').list

  const reportsTail = normalized.match(/^\/Accounts\/Reports?\/([A-Za-z0-9-]+)\s*$/i)
  if (reportsTail) return routeForReportSlug(reportsTail[1])

  return null
}

/**
 * Resolve report menu items by display name when murl is empty.
 * @param {string} menuName
 * @returns {string|null}
 */
export function resolveReportMenuByName(menuName) {
  if (!menuName?.trim()) return null

  const name = menuName.trim().toLowerCase()

  if (name.includes('account ledger') || name === 'ledger' || name.includes('gl ledger')) {
    return getReportRoutes('account-ledger').list
  }

  if (name.includes('trial balance') || name.includes('trail balance') || name === 'trial bal') {
    return getReportRoutes('trial-balance').list
  }

  return null
}
