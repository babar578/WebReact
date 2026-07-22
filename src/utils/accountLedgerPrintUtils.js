/**
 * Helpers for rpt_TG_Lgr Account Ledger print layout.
 */

function parseDate(value) {
  if (!value) return null
  const str = String(value)
  const date = str.length >= 10 ? new Date(str.slice(0, 10)) : new Date(value)
  return Number.isNaN(date.getTime()) ? null : date
}

/** dd-MM-yyyy — matches legacy DevExpress ledger report */
export function formatLedgerDate(value, fallback = '') {
  const date = parseDate(value)
  if (!date) return fallback
  const d = String(date.getDate()).padStart(2, '0')
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const y = date.getFullYear()
  return `${d}-${m}-${y}`
}

/** Accounting amount: negatives in parentheses */
export function formatLedgerAmount(value) {
  const num = Number(value)
  if (Number.isNaN(num) || num === 0) return '-'
  const abs = Math.abs(num).toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return num < 0 ? `(${abs})` : abs
}

export function isOpeningRow(row) {
  const v = row?.IsOP
  return v === true || String(v).toUpperCase() === 'Y' || String(v) === '1'
}

/** Narration + voucher reference for non-opening rows (legacy repx expression) */
export function buildLedgerParticulars(row) {
  const narration = String(row.Narration || row.Remarks || '').trim()
  if (isOpeningRow(row)) {
    return narration || 'Opening Balance'
  }

  const parts = []
  if (narration) parts.push(narration)

  const vrNoF = row.VrNoF || row.VrNoFa || row.VrNoFb || ''
  const vrDate = formatLedgerDate(row.VrDate)
  const vrLNo = row.VrLNo

  if (vrNoF) {
    let ref = String(vrNoF)
    if (vrDate) ref += ` » ${vrDate}`
    if (vrLNo) ref += ` » ${vrLNo}`
    parts.push(ref)
  }

  return parts.join('\n') || '—'
}

export function getLedgerClosingAmount(row) {
  const rt = Number(row.AmtCLBase_RT ?? row.AmtCLBaseRT)
  if (!Number.isNaN(rt) && rt !== 0) return rt
  const base = Number(row.AmtCLBase ?? row.AmtBLBase ?? row.AmtBL)
  return Number.isNaN(base) ? 0 : base
}

function hasValue(v) {
  if (v === null || v === undefined) return false
  if (typeof v === 'number') return v !== 0
  return String(v).trim() !== ''
}

/**
 * Conditional detail sub-lines below each ledger row (legacy SubBands).
 * @param {object} row
 * @returns {{ text: string }[]}
 */
export function buildLedgerDetailExtras(row) {
  const extras = []

  const curCode = Number(row.CurCode) || 0
  const curCodeDflt = Number(row.CurCodeDflt) || 0
  if (curCode && curCodeDflt && curCode !== curCodeDflt) {
    const abbr = row.CurAbbr || row.CurName || ''
    const rate = Number(row.ExRate) || 0
    const amt = Math.abs(Number(row.AmtBL ?? row.AmtBLBase) || 0)
    extras.push({
      text: `${abbr} @ ${rate.toFixed(8)} Amount: ${formatLedgerAmount(amt)}`,
    })
  }

  if (hasValue(row.CompCode) || hasValue(row.CompName)) {
    extras.push({
      text: `Company: ${row.CompName || ''}${row.CompAbbr ? ` (${row.CompAbbr})` : ''}`.trim(),
    })
  }

  if (hasValue(row.DocNo)) {
    extras.push({
      text: `Document #: ${row.DocNo} » Dated: ${formatLedgerDate(row.DocDate)}`,
    })
  }

  if (hasValue(row.CCCode) || hasValue(row.CCName)) {
    extras.push({
      text: `Cost Center: ${row.CCName || ''}${row.CCAbbr ? ` (${row.CCAbbr})` : ''}`.trim(),
    })
  }

  if (hasValue(row.PCCode) || hasValue(row.PCName)) {
    extras.push({
      text: `Profit Center: ${row.PCName || ''}${row.PCAbbr ? ` (${row.PCAbbr})` : ''}`.trim(),
    })
  }

  if (hasValue(row.PrjCode) || hasValue(row.PrjName)) {
    extras.push({
      text: `Project: ${row.PrjName || ''}${row.PrjAbbr ? ` (${row.PrjAbbr})` : ''}`.trim(),
    })
  }

  if (hasValue(row.WOCode) || hasValue(row.WOName)) {
    extras.push({
      text: `Work Order: ${row.WOName || ''}${row.WOAbbr ? ` (${row.WOAbbr})` : ''}`.trim(),
    })
  }

  if (hasValue(row.ChqNo)) {
    extras.push({
      text: `Cheque #: ${row.ChqNo} » Dated: ${formatLedgerDate(row.ChqDate)}`,
    })
  }

  if (hasValue(row.InvNo)) {
    extras.push({
      text: `Invoice #: ${row.InvNo} » Dated: ${formatLedgerDate(row.InvDate)}`,
    })
  }

  if (hasValue(row.DeptCode) || hasValue(row.DeptName)) {
    extras.push({ text: `Department: ${row.DeptName || row.DeptCode}` })
  }

  if (hasValue(row.ShopCode) || hasValue(row.ShopName)) {
    extras.push({ text: `Shop: ${row.ShopName || row.ShopCode}` })
  }

  if (hasValue(row.EmpCode) || hasValue(row.EmpName) || hasValue(row.EmpNo)) {
    extras.push({
      text: `Employee: ${row.EmpName || row.EmpNo || row.EmpCode}`,
    })
  }

  return extras.filter((e) => e.text && e.text !== '—')
}

export function buildAccountGroupPath(row) {
  const parts = [
    row.GLCL1Type,
    row.GLCL1Name,
    row.GLCL2Name,
    row.GLCL3Name,
  ].filter((p) => p && String(p).trim())
  return parts.join(' » ')
}
