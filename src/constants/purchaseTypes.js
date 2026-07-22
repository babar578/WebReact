/**
 * Purchase (tSTG_SP) menu route resolution — pTranType → React list route.
 */

import { PURCHASE_TYPES, getPurchaseRoutes } from './purchaseRegistry'

export const PURCHASE_TRAN_ROUTES = Object.fromEntries(
  PURCHASE_TYPES.map((p) => [p.pTranType, getPurchaseRoutes(p.pTranType).list])
)

export function routeForPurchaseTranType(pTranType) {
  if (!pTranType?.trim()) return null
  return PURCHASE_TRAN_ROUTES[pTranType.trim().toUpperCase()] ?? null
}

export function resolvePurchaseMenuPath(path) {
  if (!path?.trim()) return null

  const normalized = path.startsWith('/') ? path : `/${path}`

  const gridMatch = normalized.match(/^\/Purchase\/PgPurchaseGrid\/([A-Za-z0-9]+)\s*$/i)
  if (gridMatch) return routeForPurchaseTranType(gridMatch[1])

  const direct = normalized.match(/^\/(?:Inventory\/)?Purchase\/([A-Za-z0-9]+)\s*$/i)
  if (direct) return routeForPurchaseTranType(direct[1])

  const invMatch = normalized.match(/^\/Inventory\/tSTG_SP\/([A-Za-z0-9]+)\s*$/i)
  if (invMatch) return routeForPurchaseTranType(invMatch[1])

  return null
}

export function resolvePurchaseMenuByName(menuName) {
  if (!menuName?.trim()) return null

  const upper = menuName.trim().toUpperCase()

  for (const p of PURCHASE_TYPES) {
    if (upper.includes(p.pTranType) || upper.includes(p.ttCode)) {
      if (p.isReturn && !upper.includes('RET') && !upper.includes('RETURN')) continue
      if (!p.isReturn && (upper.includes('RET') || upper.includes('RETURN'))) continue
      if (p.isCash && upper.includes('CREDIT')) continue
      if (!p.isCash && upper.includes('CASH') && !upper.includes('CREDIT')) continue
      return getPurchaseRoutes(p.pTranType).list
    }
  }

  if (upper.includes('PCHCR') || upper.includes('PURCHASE INVOICE CREDIT')) {
    return routeForPurchaseTranType('PCHCR')
  }
  if (upper.includes('PCHCA') || upper.includes('PURCHASE INVOICE CASH')) {
    return routeForPurchaseTranType('PCHCA')
  }
  if (upper.includes('PRTCR') || upper.includes('PURCHASE RETURN CREDIT')) {
    return routeForPurchaseTranType('PRTCR')
  }
  if (upper.includes('PRTCA') || upper.includes('PURCHASE RETURN CASH')) {
    return routeForPurchaseTranType('PRTCA')
  }

  return null
}
