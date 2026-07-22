/**
 * Shop Parameter type registry — ONE module serves all parameter menus.
 *
 * Route mapping:
 *   /shop-parameters/:paramSlug  →  prmType API value
 *
 * The React route segment (paramSlug) is the only UI discriminator.
 * All seven menus (Area, Zone, Territory, …) share the same components;
 * prmType is derived here and never exposed as an editable form field.
 *
 * API filtering:
 *   GET /api/tST_Prms/GettST_PrmsAsync returns ALL records.
 *   Client-side filter: row.PrmType === config.prmType
 */

/** @typedef {{ slug: string, prmType: string, label: string, title: string }} ShopParameterTypeConfig */

/** Canonical slug → API prmType mapping for tST_PrmsController */
export const SHOP_PARAMETER_TYPE_MAP = {
  area: {
    slug: 'area',
    prmType: 'AREA',
    label: 'Area',
    title: 'Area Setup',
  },
  zone: {
    slug: 'zone',
    prmType: 'ZONE',
    label: 'Zone',
    title: 'Zone Setup',
  },
  territory: {
    slug: 'territory',
    prmType: 'TERR',
    label: 'Territory',
    title: 'Territory Setup',
  },
  distribution: {
    slug: 'distribution',
    prmType: 'DIST',
    label: 'Distribution',
    title: 'Distribution Setup',
  },
  division: {
    slug: 'division',
    prmType: 'DIVS',
    label: 'Division',
    title: 'Division Setup',
  },
  channel: {
    slug: 'channel',
    prmType: 'CHNL',
    label: 'Channel',
    title: 'Channel Setup',
  },
  'sub-channel': {
    slug: 'sub-channel',
    prmType: 'SCHN',
    label: 'Sub Channel',
    title: 'Sub Channel Setup',
  },
}

/** All registered parameter configs (for route validation and menu helpers) */
export const SHOP_PARAMETER_TYPES = Object.values(SHOP_PARAMETER_TYPE_MAP)

/**
 * Resolve config from React route param `:paramSlug`.
 * @param {string} paramSlug — e.g. "area", "sub-channel"
 * @returns {ShopParameterTypeConfig | null}
 */
export function getShopParameterConfigBySlug(paramSlug) {
  if (!paramSlug?.trim()) return null
  const key = paramSlug.trim().toLowerCase()
  return SHOP_PARAMETER_TYPE_MAP[key] ?? null
}

/**
 * Resolve config from API prmType value (e.g. "AREA", "SCHN").
 * @param {string} prmType
 * @returns {ShopParameterTypeConfig | null}
 */
export function getShopParameterConfigByPrmType(prmType) {
  if (!prmType?.trim()) return null
  const normalized = prmType.trim().toUpperCase()
  return SHOP_PARAMETER_TYPES.find((cfg) => cfg.prmType === normalized) ?? null
}

/**
 * Build list/create/edit/view paths for a parameter slug.
 * Generic architecture: one helper replaces seven route modules.
 * @param {string} paramSlug
 */
export function shopParameterRoutes(paramSlug) {
  const base = `/shop-parameters/${paramSlug}`
  return {
    list: base,
    create: `${base}/new`,
    edit: (prmCode) => `${base}/edit/${encodeURIComponent(prmCode)}`,
    view: (prmCode) => `${base}/view/${encodeURIComponent(prmCode)}`,
  }
}

/**
 * Resolve legacy MVC menu URLs from the database:
 *   /Setups/SetupPrms/AREA   → /shop-parameters/area
 *   /Setups/SetupPrms/ZONE   → /shop-parameters/zone
 *   /Setups/SetupPrms/TERR   → /shop-parameters/territory
 *   /Setups/SetupPrms/DIST   → /shop-parameters/distribution
 *   /Setups/SetupPrms/DIVS   → /shop-parameters/division
 *   /Setups/SetupPrms/CHNL   → /shop-parameters/channel
 *   /Setups/SetupPrms/SCHN   → /shop-parameters/sub-channel
 *
 * @param {string} path — e.g. /Setups/SetupPrms/AREA
 * @returns {string|null} React route or null if not a shop parameter menu
 */
export function resolveShopParameterMenuPath(path) {
  if (!path?.trim()) return null

  const normalized = path.startsWith('/') ? path : `/${path}`
  const match = normalized.match(/^\/Setups\/SetupPrms\/([^/]+)$/i)
  if (!match) return null

  const config = getShopParameterConfigByPrmType(match[1])
  if (!config) return null

  return shopParameterRoutes(config.slug).list
}
