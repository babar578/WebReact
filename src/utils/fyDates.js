/**
 * Financial year date helpers for voucher date validation.
 * FY records expose FY (calendar year) — used as Jan 1 … Dec 31 bounds.
 */

/** @returns {{ start: string, end: string }} yyyy-MM-dd */
export function getFyDateRange(financialYear) {
  const year = Number(financialYear?.fy ?? financialYear?.FY) || new Date().getFullYear()
  return {
    start: `${year}-01-01`,
    end: `${year}-12-31`,
  }
}

/** Default voucher/document date: today if inside FY, otherwise FY end */
export function getDefaultVoucherDate(financialYear) {
  const { start, end } = getFyDateRange(financialYear)
  const today = new Date().toISOString().slice(0, 10)
  if (today < start) return end
  if (today > end) return end
  return today
}

/** True when date string (yyyy-MM-dd) falls within FY bounds */
export function isDateInFinancialYear(dateStr, financialYear) {
  if (!dateStr) return false
  const { start, end } = getFyDateRange(financialYear)
  return dateStr >= start && dateStr <= end
}
