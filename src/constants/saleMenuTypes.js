/**
 * Sale (tSTG_SP) menu route resolution — pTranType → React list route.
 */

import { SALE_TYPES, getSaleRoutes } from './saleRegistry'

export const SALE_TRAN_ROUTES = Object.fromEntries(
  SALE_TYPES.map((s) => [s.pTranType, getSaleRoutes(s.pTranType).list])
)

export function routeForSaleTranType(pTranType) {
  if (!pTranType?.trim()) return null
  return SALE_TRAN_ROUTES[pTranType.trim().toUpperCase()] ?? null
}

/** Legacy PgSalePos/SLE → cash sale POS screen */
export function routeForSalePos(ttCode) {
  if (!ttCode?.trim()) return null
  const code = ttCode.trim().toUpperCase()
  if (code === 'SLE' || code === 'SLECA') {
    return getSaleRoutes('SLECA').pos
  }
  return null
}

export function resolveSaleMenuPath(path) {
  if (!path?.trim()) return null

  const normalized = path.startsWith('/') ? path : `/${path}`

  const posMatch = normalized.match(/^\/(?:Inventory\/)?Sale\/PgSalePos\/([A-Za-z0-9]+)\s*$/i)
  if (posMatch) return routeForSalePos(posMatch[1])

  const gridMatch = normalized.match(/^\/Sale\/PgSaleGrid\/([A-Za-z0-9]+)\s*$/i)
  if (gridMatch) return routeForSaleTranType(gridMatch[1])

  const direct = normalized.match(/^\/(?:Inventory\/)?Sale\/([A-Za-z0-9]+)\s*$/i)
  if (direct) return routeForSaleTranType(direct[1])

  const invMatch = normalized.match(/^\/Inventory\/tSTG_SP\/([A-Za-z0-9]+)\s*$/i)
  if (invMatch) {
    const code = invMatch[1].toUpperCase()
    if (code.startsWith('SLE') || code.startsWith('SRT')) {
      return routeForSaleTranType(code)
    }
  }

  return null
}

export function resolveSaleMenuByName(menuName) {
  if (!menuName?.trim()) return null

  const upper = menuName.trim().toUpperCase()

  for (const s of SALE_TYPES) {
    if (upper.includes(s.pTranType) || upper.includes(s.ttCode)) {
      if (s.isReturn && !upper.includes('RET') && !upper.includes('RETURN')) continue
      if (!s.isReturn && (upper.includes('RET') || upper.includes('RETURN'))) continue
      if (s.isCash && upper.includes('CREDIT')) continue
      if (!s.isCash && upper.includes('CASH') && !upper.includes('CREDIT')) continue
      return getSaleRoutes(s.pTranType).list
    }
  }

  if (upper.includes('SLECR') || upper.includes('SALES INVOICE CREDIT')) {
    return routeForSaleTranType('SLECR')
  }
  if (upper.includes('SLECA') || upper.includes('SALES INVOICE CASH')) {
    return routeForSaleTranType('SLECA')
  }
  if (upper.includes('SRTCR') || upper.includes('SALES RETURN CREDIT')) {
    return routeForSaleTranType('SRTCR')
  }
  if (upper.includes('SRTCA') || upper.includes('SALES RETURN CASH')) {
    return routeForSaleTranType('SRTCA')
  }

  if (upper.includes('SALE') && upper.includes('INVOICE') && upper.includes('CREDIT')) {
    return routeForSaleTranType('SLECR')
  }
  if (upper.includes('SALE') && upper.includes('INVOICE') && upper.includes('CASH')) {
    return routeForSaleTranType('SLECA')
  }
  if (upper.includes('SALE') && upper.includes('RETURN') && upper.includes('CREDIT')) {
    return routeForSaleTranType('SRTCR')
  }
  if (upper.includes('SALE') && upper.includes('RETURN') && upper.includes('CASH')) {
    return routeForSaleTranType('SRTCA')
  }

  if (upper.includes('POINT OF SALE') || (upper.includes('POS') && upper.includes('SALE'))) {
    return routeForSalePos('SLE')
  }

  return null
}
