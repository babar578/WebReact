/**
 * Shared criteria for ComReport GL reports (Account Ledger, Trial Balance).
 * Mirrors Mdl_usp_rTG_LgrCriteria / Mdl_usp_rTG_TrlCriteria from bmSmartX.MODELS.
 */

import { getFyDateRange } from '../utils/fyDates'

/** @typedef {Object} ReportCriteria
 * @property {number} FYCode
 * @property {string} DateFrom — yyyy-MM-dd
 * @property {string} DateTo — yyyy-MM-dd
 * @property {number} CurCode
 * @property {number} GLCL1Code
 * @property {number} GLCL2Code
 * @property {number} GLCL3Code
 * @property {number} AccCode — GLCL4 account code
 * @property {string} AccType — account type filter (optional)
 */

/**
 * @param {{ fyCode?: number, financialYear?: object, curCode?: number, accCode?: number, accType?: string, dateFrom?: string, dateTo?: string, glcl1Code?: number, glcl2Code?: number, glcl3Code?: number }} [ctx]
 * @returns {ReportCriteria}
 */
export function emptyReportCriteria(ctx = {}) {
  const fyCode = Number(ctx.fyCode) || 0
  const range = getFyDateRange(ctx.financialYear)

  return {
    FYCode: fyCode,
    DateFrom: ctx.dateFrom || range.start,
    DateTo: ctx.dateTo || range.end,
    CurCode: Number(ctx.curCode) || 1,
    GLCL1Code: Number(ctx.glcl1Code) || 0,
    GLCL2Code: Number(ctx.glcl2Code) || 0,
    GLCL3Code: Number(ctx.glcl3Code) || 0,
    AccCode: Number(ctx.accCode) || 0,
    AccType: ctx.accType || '',
  }
}

/**
 * Build POST body for ComReport endpoints.
 * @param {ReportCriteria} criteria
 */
export function toReportCriteriaPayload(criteria) {
  return {
    FYCode: Number(criteria.FYCode) || 0,
    DateFrom: criteria.DateFrom,
    DateTo: criteria.DateTo,
    CurCode: Number(criteria.CurCode) || 0,
    GLCL1Code: Number(criteria.GLCL1Code) || 0,
    GLCL2Code: Number(criteria.GLCL2Code) || 0,
    GLCL3Code: Number(criteria.GLCL3Code) || 0,
    AccCode: Number(criteria.AccCode) || 0,
    AccType: criteria.AccType || '',
  }
}

function validateDates(criteria, errors) {
  if (!Number(criteria.FYCode)) {
    errors.FYCode = 'Financial year is required'
  }
  if (!criteria.DateFrom) {
    errors.DateFrom = 'Date from is required'
  }
  if (!criteria.DateTo) {
    errors.DateTo = 'Date to is required'
  }
  if (criteria.DateFrom && criteria.DateTo && criteria.DateFrom > criteria.DateTo) {
    errors.DateTo = 'Date to must be on or after date from'
  }
  if (!Number(criteria.CurCode)) {
    errors.CurCode = 'Currency is required'
  }
}

/**
 * Account Ledger — account (level 4) optional; filter by COA levels or account type.
 * @param {ReportCriteria} criteria
 * @returns {Record<string, string>}
 */
export function validateAccountLedgerCriteria(criteria) {
  const errors = {}
  validateDates(criteria, errors)
  return errors
}

/**
 * Trial Balance — account optional; COA level filters allowed.
 * @param {ReportCriteria} criteria
 * @returns {Record<string, string>}
 */
export function validateTrialBalanceCriteria(criteria) {
  const errors = {}
  validateDates(criteria, errors)
  return errors
}

/** @deprecated use validateAccountLedgerCriteria or validateTrialBalanceCriteria */
export function validateReportCriteria(criteria) {
  return validateAccountLedgerCriteria(criteria)
}
