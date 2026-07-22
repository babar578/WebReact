/**
 * Inventory report modules — Item Ledger & Item Trial (ComReport / tTI_SP).
 */

/** @typedef {Object} InventoryReportTypeConfig
 * @property {string} slug
 * @property {string} label
 * @property {string} shortLabel
 * @property {string} menuLabel
 * @property {string} menuDescription
 * @property {string} legacyMenuUrl
 * @property {string} filterStorageKey
 * @property {'ITEM_LEDGER' | 'ITEM_TRIAL' | 'ITEM_TRIAL_REF_DATE'} endpointKey
 * @property {string} printTitle
 * @property {string} printSubtitle
 */

/** @type {InventoryReportTypeConfig[]} */
export const INVENTORY_REPORT_TYPES = [
  {
    slug: 'item-ledger',
    label: 'Item Ledger Report',
    shortLabel: 'Item Ledger',
    menuLabel: 'Item Ledger Report',
    menuDescription: 'Item detail ledger report',
    legacyMenuUrl: '/StpInventory/RptSpItemLedger',
    filterStorageKey: 'item_ledger_filters',
    endpointKey: 'ITEM_LEDGER',
    printTitle: 'Item Detail Report',
    printSubtitle: 'Item Report',
  },
  {
    slug: 'item-trial',
    label: 'Item Trial Report',
    shortLabel: 'Item Trial',
    menuLabel: 'Item Trial Report',
    menuDescription: 'Item summary / trial balance report',
    legacyMenuUrl: '/StpInventory/RptSpItemTrail',
    filterStorageKey: 'item_trial_filters',
    endpointKey: 'ITEM_TRIAL',
    printTitle: 'Item Summary Report',
    printSubtitle: 'Item Report',
  },
]

export const INVENTORY_REPORT_REGISTRY = Object.fromEntries(
  INVENTORY_REPORT_TYPES.map((r) => [r.slug, r])
)

export function getInventoryReportRoutes(slug) {
  const base = `/inventory/reports/${slug}`
  return { list: base }
}

export function getInventoryReportBySlug(slug) {
  if (!slug) return null
  return INVENTORY_REPORT_REGISTRY[String(slug).toLowerCase()] ?? null
}
