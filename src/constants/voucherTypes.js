/**
 * Voucher (tSTG_Vr) menu route resolution — TTCode → React list route.
 */

import { VOUCHER_TYPES, getVoucherRoutes } from './voucherRegistry'

/** Implemented voucher list routes by transaction type code */
export const VOUCHER_TT_ROUTES = Object.fromEntries(
  VOUCHER_TYPES.map((v) => [v.ttCode, getVoucherRoutes(v.slug).list])
)

export function routeForVoucherType(ttCode) {
  if (!ttCode?.trim()) return null
  return VOUCHER_TT_ROUTES[ttCode.trim().toUpperCase()] ?? null
}

export function resolveVoucherMenuPath(path) {
  if (!path?.trim()) return null

  const normalized = path.startsWith('/') ? path : `/${path}`

  const gridMatch = normalized.match(/^\/Accounts\/AccountAJVGrid\/([A-Za-z0-9]+)\s*$/i)
  if (gridMatch) return routeForVoucherType(gridMatch[1])

  const voucherMatch = normalized.match(/^\/Accounts\/Vouchers?\/([A-Za-z0-9]+)\s*$/i)
  if (voucherMatch) return routeForVoucherType(voucherMatch[1])

  const tstgMatch = normalized.match(/^\/Accounts\/tSTG_Vr\/([A-Za-z0-9]+)\s*$/i)
  if (tstgMatch) return routeForVoucherType(tstgMatch[1])

  const accountsTail = normalized.match(/^\/Accounts\/[A-Za-z0-9_/]+\/([A-Z]{2,4})\s*$/i)
  if (accountsTail) return routeForVoucherType(accountsTail[1])

  return null
}

export function resolveVoucherMenuByName(menuName) {
  if (!menuName?.trim()) return null

  const upper = menuName.trim().toUpperCase()
  const prefixMatch = upper.match(/^([A-Z]{2,4})\s*[-–]/)
  if (prefixMatch) return routeForVoucherType(prefixMatch[1])

  if (upper.includes('AJV') || (upper.includes('JOURNAL') && upper.includes('VOUCHER'))) {
    return VOUCHER_TT_ROUTES.AJV
  }
  if (upper.includes('BPV') || (upper.includes('BANK') && upper.includes('PAYMENT'))) {
    return VOUCHER_TT_ROUTES.BPV
  }
  if (upper.includes('BRV') || (upper.includes('BANK') && upper.includes('RECEIPT'))) {
    return VOUCHER_TT_ROUTES.BRV
  }
  if (upper.includes('CPV') || (upper.includes('CASH') && upper.includes('PAYMENT'))) {
    return VOUCHER_TT_ROUTES.CPV
  }
  if (upper.includes('CRV') || (upper.includes('CASH') && upper.includes('RECEIPT'))) {
    return VOUCHER_TT_ROUTES.CRV
  }
  if (upper.includes('OJV') || upper.includes('OTHER JOURNAL')) {
    return VOUCHER_TT_ROUTES.OJV
  }

  return null
}
