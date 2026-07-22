/**
 * Inventory Store (tSTI_IDs) menu route resolution — pTranType → React list route.
 */

import { INVENTORY_STORE_TYPES, getInventoryStoreRoutes } from './inventoryStoreRegistry'

export const INVENTORY_STORE_TRAN_ROUTES = Object.fromEntries(
  INVENTORY_STORE_TYPES.map((t) => [t.pTranType, getInventoryStoreRoutes(t.pTranType).list])
)

export function routeForInventoryStoreTranType(pTranType) {
  if (!pTranType?.trim()) return null
  return INVENTORY_STORE_TRAN_ROUTES[pTranType.trim().toUpperCase()] ?? null
}

export function resolveInventoryStoreMenuPath(path) {
  if (!path?.trim()) return null

  const normalized = path.startsWith('/') ? path : `/${path}`

  const gridMatch = normalized.match(/^\/Inventory\/PgInventoryGrid\/([A-Za-z0-9]+)\s*$/i)
  if (gridMatch) return routeForInventoryStoreTranType(gridMatch[1])

  const addMatch = normalized.match(/^\/Inventory\/PgInventoryInv(?:OBN)?Add\/([A-Za-z0-9]+)/i)
  if (addMatch) return routeForInventoryStoreTranType(addMatch[1])

  const editMatch = normalized.match(/^\/Inventory\/PgInventoryInv(?:OBN)?Edit\/([A-Za-z0-9]+)/i)
  if (editMatch) return routeForInventoryStoreTranType(editMatch[1])

  const direct = normalized.match(/^\/Inventory\/(?:Store|tSTI_IDs)\/([A-Za-z0-9]+)\s*$/i)
  if (direct) return routeForInventoryStoreTranType(direct[1])

  return null
}

export function resolveInventoryStoreMenuByName(menuName) {
  if (!menuName?.trim()) return null

  const upper = menuName.trim().toUpperCase()

  for (const t of INVENTORY_STORE_TYPES) {
    if (upper.includes(t.pTranType) || upper === t.ttCode) {
      return getInventoryStoreRoutes(t.pTranType).list
    }
  }

  if (upper.includes('OPENING BALANCE') || upper.includes('OPENING STOCK')) {
    return routeForInventoryStoreTranType('OBN')
  }
  if (upper.includes('MATERIAL ISSUE') || upper.includes('ISSUE STORE')) {
    return routeForInventoryStoreTranType('MIN')
  }
  if (upper.includes('STORE TRANSFER') || upper.includes('TRANSFER NOTE')) {
    return routeForInventoryStoreTranType('STS')
  }
  if (
    upper.includes('GOODS RECEIVED') ||
    upper.includes('GOODS RECEIPT') ||
    (upper.includes('GRN') && !upper.includes('PURCHASE'))
  ) {
    return routeForInventoryStoreTranType('GRT')
  }

  return null
}
