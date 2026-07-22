/**
 * Mobile Sales Order menu route resolution.
 */

import { MOBILE_SO_TYPES, getMobileSoRoutes } from './mobileSoRegistry'

export const MOBILE_SO_TRAN_ROUTES = Object.fromEntries(
  MOBILE_SO_TYPES.map((t) => [t.pTranType, getMobileSoRoutes(t.pTranType).list])
)

export function routeForMobileSoTranType(pTranType) {
  if (!pTranType?.trim()) return null
  return MOBILE_SO_TRAN_ROUTES[pTranType.trim().toUpperCase()] ?? null
}

export function resolveMobileSoMenuPath(path) {
  if (!path?.trim()) return null

  const normalized = path.startsWith('/') ? path : `/${path}`

  const gridMatch = normalized.match(
    /^\/(?:Mobile|Sale)\/PgSalesOrderGrid\/([A-Za-z0-9]+)\s*$/i
  )
  if (gridMatch) return routeForMobileSoTranType(gridMatch[1])

  const direct = normalized.match(/^\/Mobile\/(?:tTI_SO|SalesOrder)\/([A-Za-z0-9]+)\s*$/i)
  if (direct) return routeForMobileSoTranType(direct[1])

  return null
}

export function resolveMobileSoMenuByName(menuName) {
  if (!menuName?.trim()) return null

  const upper = menuName.trim().toUpperCase()

  for (const t of MOBILE_SO_TYPES) {
    if (upper.includes(t.pTranType) || upper === t.ttCode) {
      return getMobileSoRoutes(t.pTranType).list
    }
  }

  if (upper.includes('MOBILE SALES') || upper.includes('SALES ORDER')) {
    return routeForMobileSoTranType('SOM')
  }

  return null
}
