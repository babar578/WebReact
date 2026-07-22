import { getInventoryReportRoutes } from './inventoryReportRegistry'

export function resolveInventoryReportMenuPath(path) {
  if (!path?.trim()) return null
  const normalized = path.startsWith('/') ? path : `/${path}`

  if (/^\/StpInventory\/RptSpItemLedger/i.test(normalized)) {
    return getInventoryReportRoutes('item-ledger').list
  }
  if (/^\/StpInventory\/RptSpItemTrail/i.test(normalized)) {
    return getInventoryReportRoutes('item-trial').list
  }
  if (/^\/Inventory\/Reports?\/item-ledger/i.test(normalized)) {
    return getInventoryReportRoutes('item-ledger').list
  }
  if (/^\/Inventory\/Reports?\/item-trial/i.test(normalized)) {
    return getInventoryReportRoutes('item-trial').list
  }
  return null
}

export function resolveInventoryReportMenuByName(menuName) {
  if (!menuName?.trim()) return null
  const name = menuName.trim().toLowerCase()

  if (name.includes('item ledger') || name.includes('items ledger')) {
    return getInventoryReportRoutes('item-ledger').list
  }
  if (
    name.includes('item trial') ||
    name.includes('items trial') ||
    name.includes('item trail') ||
    name.includes('items trail')
  ) {
    return getInventoryReportRoutes('item-trial').list
  }
  return null
}
