/**
 * Inventory Store document registry — one module for OBN | MIN | STS | GRT.
 * Backend: /tSTI_IDs/*  (TTCode GRT = Goods Received / GRN in UI).
 */

/** @typedef {Object} InventoryStoreTypeConfig
 * @property {string} pTranType — route key (OBN, MIN, STS, GRT)
 * @property {string} ttCode — same as pTranType
 * @property {'OpeningBalanceForm'|'StoreDocForm'} formFamily
 * @property {boolean} requiresFromToStores — STS / GRT
 * @property {boolean} requiresSourceDoc — GRT only (locked STS)
 * @property {boolean} useSxStockPicker — MIN / STS / GRT
 * @property {string} label
 * @property {string} shortLabel
 * @property {string} menuLabel
 * @property {string} menuDescription
 * @property {string} legacyMenuUrl
 * @property {string} defaultInvDocNoF
 * @property {string} filterStorageKey
 */

/** @type {InventoryStoreTypeConfig[]} */
export const INVENTORY_STORE_TYPES = [
  {
    pTranType: 'OBN',
    ttCode: 'OBN',
    formFamily: 'OpeningBalanceForm',
    requiresFromToStores: false,
    requiresSourceDoc: false,
    useSxStockPicker: false,
    label: 'Opening Balance Store',
    shortLabel: 'OBN',
    menuLabel: 'OBN - Opening Balance Store',
    menuDescription: 'Seed opening stock into a store',
    legacyMenuUrl: '/Inventory/PgInventoryGrid/OBN',
    defaultInvDocNoF: 'OBN-0000-000000',
    filterStorageKey: 'inventory_obn_filters',
  },
  {
    pTranType: 'MIN',
    ttCode: 'MIN',
    formFamily: 'StoreDocForm',
    requiresFromToStores: false,
    requiresSourceDoc: false,
    useSxStockPicker: true,
    label: 'Material Issue Store',
    shortLabel: 'MIN',
    menuLabel: 'MIN - Material Issue Store',
    menuDescription: 'Issue materials from a store',
    legacyMenuUrl: '/Inventory/PgInventoryGrid/MIN',
    defaultInvDocNoF: 'MIN-0000-000000',
    filterStorageKey: 'inventory_min_filters',
  },
  {
    pTranType: 'STS',
    ttCode: 'STS',
    formFamily: 'StoreDocForm',
    requiresFromToStores: true,
    requiresSourceDoc: false,
    useSxStockPicker: true,
    label: 'Store Transfer',
    shortLabel: 'STS',
    menuLabel: 'STS - Store Transfer',
    menuDescription: 'Transfer stock between stores',
    legacyMenuUrl: '/Inventory/PgInventoryGrid/STS',
    defaultInvDocNoF: 'STS-0000-000000',
    filterStorageKey: 'inventory_sts_filters',
  },
  {
    pTranType: 'GRT',
    ttCode: 'GRT',
    formFamily: 'StoreDocForm',
    requiresFromToStores: true,
    requiresSourceDoc: true,
    useSxStockPicker: true,
    label: 'Goods Received Store (GRN)',
    shortLabel: 'GRT',
    menuLabel: 'GRT - Goods Received Store',
    menuDescription: 'Goods receipt against locked store transfer',
    legacyMenuUrl: '/Inventory/PgInventoryGrid/GRT',
    defaultInvDocNoF: 'GRT-0000-000000',
    filterStorageKey: 'inventory_grt_filters',
  },
]

/** @type {Record<string, InventoryStoreTypeConfig>} */
export const INVENTORY_STORE_REGISTRY = Object.fromEntries(
  INVENTORY_STORE_TYPES.map((t) => [t.pTranType, t])
)

/**
 * React routes for an inventory store transaction type.
 * @param {string} pTranType
 */
export function getInventoryStoreRoutes(pTranType) {
  const base = `/inventory/${pTranType}`
  return {
    list: base,
    add: `${base}/add`,
    addFromSource: (invDocNo) => `${base}/add/${encodeURIComponent(invDocNo)}`,
    addFromSourcePattern: `${base}/add/:pMastInvDocNo`,
    edit: (invDocNo) => `${base}/edit/${encodeURIComponent(invDocNo)}`,
    editPattern: `${base}/edit/:invDocNo`,
  }
}

/**
 * @param {string} pTranType
 * @returns {InventoryStoreTypeConfig|null}
 */
export function getInventoryStoreByTranType(pTranType) {
  if (!pTranType) return null
  return INVENTORY_STORE_REGISTRY[String(pTranType).toUpperCase()] ?? null
}

/**
 * Client-side list filter — ttCode === pTranType.
 * @param {InventoryStoreTypeConfig} config
 * @param {object} row
 */
export function matchesInventoryStoreType(config, row) {
  const tt = (row.TTCode || row.ttCode || '').toUpperCase()
  return tt === String(config.ttCode).toUpperCase()
}

/** STS config used as GRT source document type */
export function getGrtSourceConfig() {
  return INVENTORY_STORE_REGISTRY.STS
}
