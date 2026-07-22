/**
 * tTI_SPM.SaleType — must match CHK_SaleType constraint.
 *
 * DIRECT — purchase (PCH / PRT)
 * ECOM   — ecommerce sales (SLE / SRT)
 * SHOPS  — shop sales (SLE / SRT)
 *
 * TTCode (PCH, PRT, SLE, SRT) is a separate field from SaleType.
 */

export const SALE_TYPE = {
  DIRECT: 'DIRECT',
  ECOM: 'ECOM',
  SHOPS: 'SHOPS',
}

/** @type {readonly string[]} */
export const SALE_TYPE_VALUES = Object.freeze(Object.values(SALE_TYPE))

/** Transaction type codes — distinct from SaleType */
export const TT_CODE = {
  PCH: 'PCH',
  PRT: 'PRT',
  SLE: 'SLE',
  SRT: 'SRT',
}

/** Purchase invoices and returns always use DIRECT */
export function getPurchaseSaleType() {
  return SALE_TYPE.DIRECT
}

/** Default SaleType for shop sales (SLE / SRT) */
export function getShopSaleType() {
  return SALE_TYPE.SHOPS
}

/** Default SaleType for ecommerce sales */
export function getEcomSaleType() {
  return SALE_TYPE.ECOM
}

/** Normalize API/form value to a valid SaleType, or fallback */
export function normalizeSaleType(value, fallback = SALE_TYPE.DIRECT) {
  const upper = String(value || '').trim().toUpperCase()
  return SALE_TYPE_VALUES.includes(upper) ? upper : fallback
}

/** Default SaleType for a transaction config (purchase vs sale by TTCode) */
export function getDefaultSaleTypeForConfig(config) {
  const tt = String(config?.ttCode || '').toUpperCase()
  if (tt === TT_CODE.SLE || tt === TT_CODE.SRT) return getShopSaleType()
  return getPurchaseSaleType()
}
