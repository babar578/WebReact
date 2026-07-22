/**
 * Financial Year model — mirrors MdltCG_FYs from bmSmartX.MODELS.MdlAccounts.
 *
 * Why this model exists:
 * bmSmartX is a multi-year accounting system. Every transaction, report, and
 * voucher is scoped to a Financial Year (FY). The user must pick an FY at login
 * so the rest of the app knows which year's data to load.
 *
 * Reference pattern for future dropdown models:
 * 1. Define a JSDoc typedef for IDE autocomplete
 * 2. Provide normalize* helpers to handle camelCase/PascalCase API responses
 * 3. Keep UI components free of API shape knowledge
 */

/**
 * @typedef {Object} FinancialYear
 * @property {number} fyCode  - Primary key sent to APIs (dropdown value)
 * @property {number} fy      - Calendar year the FY starts in
 * @property {number} op      - Opening period
 * @property {string} fyName  - Display label, e.g. "2024-2025" (dropdown text)
 * @property {boolean} isFinal
 * @property {boolean} isActive
 * @property {number} orderBy - Sort order from backend
 * @property {string} uid
 */

/**
 * Normalizes a single FY record from API JSON (camelCase or PascalCase).
 * @param {object} raw
 * @returns {FinancialYear}
 */
export function normalizeFinancialYear(raw) {
  if (!raw) {
    return {
      fyCode: 0,
      fy: 0,
      op: 0,
      fyName: '',
      isFinal: false,
      isActive: false,
      orderBy: 0,
      uid: '',
    }
  }

  return {
    fyCode: raw.fyCode ?? raw.FYCode ?? 0,
    fy: raw.fy ?? raw.FY ?? 0,
    op: raw.op ?? raw.OP ?? 0,
    fyName: raw.fyName ?? raw.FYName ?? '',
    isFinal: raw.isFinal ?? raw.IsFinal ?? false,
    isActive: raw.isActive ?? raw.IsActive ?? false,
    orderBy: raw.orderBy ?? raw.OrderBy ?? 0,
    uid: raw.uid ?? raw.UID ?? '',
  }
}

/**
 * Normalizes and prepares FY list for dropdown binding.
 * Active years only, sorted by orderBy ascending.
 * @param {object[]} list
 * @returns {FinancialYear[]}
 */
export function normalizeFinancialYears(list) {
  return (Array.isArray(list) ? list : [])
    .map(normalizeFinancialYear)
    .filter((fy) => fy.isActive && fy.fyName)
    .sort((a, b) => a.orderBy - b.orderBy || a.fyCode - b.fyCode)
}

/**
 * Finds a full FY object by fyCode (used when rehydrating from localStorage).
 * @param {FinancialYear[]} years
 * @param {number|string} fyCode
 * @returns {FinancialYear|null}
 */
export function findFinancialYearByCode(years, fyCode) {
  const code = Number(fyCode)
  return years.find((fy) => fy.fyCode === code) ?? null
}
