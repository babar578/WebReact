import { STORAGE_KEYS } from '../constants/api'
import { normalizeFinancialYear } from '../models/FinancialYear'
import { storage } from './storage'

/**
 * Financial year from localStorage — set at login (AuthContext → webreact_financial_year).
 * Use this for FY-scoped API calls (pFYCode, voucher header FYCode).
 */

/** @returns {import('../models/FinancialYear').FinancialYear|null} */
export function getLoggedInFinancialYear() {
  const stored = storage.get(STORAGE_KEYS.FINANCIAL_YEAR)
  if (stored?.fyCode || stored?.FYCode) {
    return normalizeFinancialYear(stored)
  }
  return null
}

/** FYCode from localStorage (login). Returns 0 if not logged in. */
export function getLoggedInFyCode() {
  const fy = getLoggedInFinancialYear()
  if (fy?.fyCode) return Number(fy.fyCode)

  const user = storage.get(STORAGE_KEYS.USER)
  return Number(user?.fyCode ?? user?.FYCode ?? 0) || 0
}
