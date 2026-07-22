/**
 * Typed Chart-of-Account category screens (Supplier / Customer / Bank / Cash).
 *
 * These are NOT separate entities — they are GLCL3 Type filters over tSTG_GLCL3,
 * with party/account CRUD on tSTG_GLCL4 under the selected Level III row.
 *
 * Route segment `:accountSlug` is the only UI discriminator (parallel to shopParameterTypes).
 */

/** @typedef {{ type: string, slug: string, title: string, singular: string, showPartyPanel: boolean, showItemRates: boolean, rowTint?: string }} CoaAccountTypeConfig */

/** Canonical GLCL3Type values used by party screens */
export const COA_PARTY_TYPES = ['VENDOR', 'CUSTOMER', 'BANK', 'CASH']

/** Level I financial-statement types (hardcoded, legacy Mdl_CoaTypes) */
export const COA1_TYPES = ['ASSET', 'LIABILITY', 'CAPITAL', 'INCOME', 'EXPENSE']

/** Level III account types (hardcoded, legacy Mdl_CoaTypes) */
export const COA3_TYPES = ['GENERAL', 'BANK', 'VENDOR', 'CASH', 'CUSTOMER']

/** @type {Record<string, CoaAccountTypeConfig>} */
export const COA_ACCOUNT_TYPE_MAP = {
  suppliers: {
    type: 'VENDOR',
    slug: 'suppliers',
    title: 'Suppliers',
    singular: 'Supplier',
    showPartyPanel: true,
    showItemRates: true,
  },
  customers: {
    type: 'CUSTOMER',
    slug: 'customers',
    title: 'Customers',
    singular: 'Customer',
    showPartyPanel: true,
    showItemRates: true,
    rowTint: 'customer',
  },
  banks: {
    type: 'BANK',
    slug: 'banks',
    title: 'Banks',
    singular: 'Bank',
    showPartyPanel: false,
    showItemRates: false,
  },
  cash: {
    type: 'CASH',
    slug: 'cash',
    title: 'Cash',
    singular: 'Cash',
    showPartyPanel: false,
    showItemRates: false,
  },
}

/** Alias map: route segment or type → slug */
const ALIAS_TO_SLUG = {
  suppliers: 'suppliers',
  supplier: 'suppliers',
  vendor: 'suppliers',
  vendors: 'suppliers',
  customers: 'customers',
  customer: 'customers',
  banks: 'banks',
  bank: 'banks',
  cash: 'cash',
}

/**
 * Resolve config from React route param `:accountSlug` or type string.
 * Accepts: suppliers | customers | banks | cash | VENDOR | CUSTOMER | BANK | CASH
 * @param {string} accountSlugOrType
 * @returns {CoaAccountTypeConfig | null}
 */
export function getCoaAccountTypeConfig(accountSlugOrType) {
  if (!accountSlugOrType?.trim()) return null
  const raw = accountSlugOrType.trim()
  const lower = raw.toLowerCase()
  const slug = ALIAS_TO_SLUG[lower]
  if (slug) return COA_ACCOUNT_TYPE_MAP[slug]

  const byType = Object.values(COA_ACCOUNT_TYPE_MAP).find(
    (cfg) => cfg.type === raw.toUpperCase()
  )
  return byType ?? null
}

/**
 * Build list / accounts / item-rate paths for a typed COA category.
 * @param {string} accountSlug — e.g. "suppliers"
 */
export function coaTypedRoutes(accountSlug) {
  const base = `/setups/coa/${accountSlug}`
  return {
    list: base,
    accounts: (glcl3Code) => `${base}/${encodeURIComponent(glcl3Code)}/accounts`,
  }
}

export function coaItemRateRoute(glcl4Code) {
  return `/setups/coa/accounts/${encodeURIComponent(glcl4Code)}/item-rates`
}

/**
 * Whether party contact fields are required for this GLCL3/4 type.
 * @param {string} type
 */
export function isPartyType(type) {
  const t = String(type || '').toUpperCase()
  return t === 'VENDOR' || t === 'CUSTOMER'
}

/**
 * Resolve legacy MVC menu URL for typed COA screens.
 * @param {string} path
 * @returns {string | null}
 */
export function resolveCoaTypedMenuPath(path) {
  if (!path?.trim()) return null
  const normalized = path.startsWith('/') ? path : `/${path}`
  const lower = normalized.toLowerCase()

  const legacyMap = {
    '/setups/coa/suppliers': '/setups/coa/suppliers',
    '/setups/coa/customers': '/setups/coa/customers',
    '/setups/coa/banks': '/setups/coa/banks',
    '/setups/coa/cash': '/setups/coa/cash',
    '/setups/coa/vendor': '/setups/coa/suppliers',
    '/setups/coa/vendors': '/setups/coa/suppliers',
    '/setups/coa/customer': '/setups/coa/customers',
    '/setups/coa/bank': '/setups/coa/banks',
  }
  if (legacyMap[lower]) return legacyMap[lower]

  return null
}

/**
 * Resolve typed COA menu by display name when murl is empty.
 * @param {string} menuName
 * @returns {string}
 */
export function resolveCoaTypedMenuByName(menuName) {
  if (!menuName?.trim()) return ''
  const n = menuName.trim().toLowerCase()
  if (n.includes('supplier') || n === 'vendor' || n === 'vendors') return '/setups/coa/suppliers'
  if (n.includes('customer')) return '/setups/coa/customers'
  if (n === 'banks' || n === 'bank' || n.includes('bank account')) return '/setups/coa/banks'
  if (n === 'cash' || n.includes('cash account')) return '/setups/coa/cash'
  return ''
}
