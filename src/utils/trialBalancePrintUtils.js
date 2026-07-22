/**
 * Helpers for rpt_TG_Trl Trial Balance print / screen layout.
 */

import { formatLedgerAmount, formatLedgerDate } from './accountLedgerPrintUtils'

export { formatLedgerAmount as formatTrialBalanceAmount, formatLedgerDate as formatTrialBalanceDate }

/** Sort: GLCL4Name ASC, GLCL4Abbr ASC — matches rpt_TG_Trl.repx Detail band */
export function sortTrialBalanceRows(rows) {
  return [...(rows || [])].sort((a, b) => {
    const nameA = String(a.GLCL4Name || '').toLowerCase()
    const nameB = String(b.GLCL4Name || '').toLowerCase()
    if (nameA !== nameB) return nameA.localeCompare(nameB)
    return String(a.GLCL4Abbr || '').localeCompare(String(b.GLCL4Abbr || ''))
  })
}

export function buildTrialBalanceSubtitle(criteria) {
  const from = formatLedgerDate(criteria?.DateFrom)
  const to = formatLedgerDate(criteria?.DateTo)
  return from && to ? `From ${from} To ${to}` : ''
}

export function getTrialBalanceFyName(rows) {
  const row = (rows || []).find((r) => r.FYName)
  return row?.FYName || ''
}

/** Flat rows for CSV/Excel export */
export function flattenTrialBalanceForExport(rows) {
  return sortTrialBalanceRows(rows).map((row) => ({
    AccountCode: row.GLCL4Abbr || '',
    AccountName: row.GLCL4Name || '',
    Opening: row.AmtOPBase,
    Debit: row.AmtDRBase,
    Credit: row.AmtCRBase,
    Closing: row.AmtCLBase,
  }))
}

export const TRIAL_BALANCE_EXPORT_COLUMNS = [
  { key: 'AccountCode', label: 'Account Code' },
  { key: 'AccountName', label: 'Account Title' },
  { key: 'Opening', label: 'Opening' },
  { key: 'Debit', label: 'Debit' },
  { key: 'Credit', label: 'Credit' },
  { key: 'Closing', label: 'Closing' },
]
