import { getFyDateRange } from '../utils/fyDates'

/** @typedef {Object} ItemReportCriteria
 * @property {number} FYCode
 * @property {string} DateFrom
 * @property {string} DateTo
 * @property {number} StoreCode
 * @property {number} CurCode
 * @property {number} IMCL4Code
 * @property {boolean} [ByReferenceDate]
 */

export function emptyItemReportCriteria(ctx = {}) {
  const range = getFyDateRange(ctx.financialYear)
  return {
    FYCode: Number(ctx.fyCode) || 0,
    DateFrom: ctx.dateFrom || range.end,
    DateTo: ctx.dateTo || range.end,
    StoreCode: Number(ctx.storeCode) || 0,
    CurCode: Number(ctx.curCode) || 1,
    IMCL4Code: Number(ctx.imcl4Code) || 0,
    ByReferenceDate: Boolean(ctx.byReferenceDate),
  }
}

export function toItemReportCriteriaPayload(criteria) {
  return {
    FYCode: Number(criteria.FYCode) || 0,
    DateFrom: criteria.DateFrom,
    DateTo: criteria.DateTo,
    StoreCode: Number(criteria.StoreCode) || 0,
    CurCode: Number(criteria.CurCode) || 0,
    IMCL4Code: Number(criteria.IMCL4Code) || 0,
  }
}

export function validateItemReportCriteria(criteria) {
  const errors = {}
  if (!Number(criteria.FYCode)) errors.FYCode = 'Financial year is required'
  if (!criteria.DateFrom) errors.DateFrom = 'From date is required'
  if (!criteria.DateTo) errors.DateTo = 'To date is required'
  if (criteria.DateFrom && criteria.DateTo && criteria.DateFrom > criteria.DateTo) {
    errors.DateTo = 'To date must be on or after from date'
  }
  if (!Number(criteria.CurCode)) errors.CurCode = 'Currency is required'
  if (!Number(criteria.StoreCode)) errors.StoreCode = 'Store is required'
  return errors
}
