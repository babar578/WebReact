import { emptyVoucherLine, nextLineNumber } from '../../models/VoucherModel'
import { getPaymentVoucherConfig } from './config/paymentVoucherConfig'

export function isVhlLine(line) {
  const v = line?.IsVHL
  return v === true || v === 1 || String(v).toUpperCase() === 'TRUE' || String(v) === '1'
}

/** Top detail line defaults — IsVHL=1, GLCL4CodeRef=null */
export function emptyTopDetailLine(overrides = {}) {
  return emptyVoucherLine({
    VrLNo: 0,
    IsVHL: true,
    GLCL4CodeRef: null,
    AmtDR: '',
    AmtCR: '',
    ...overrides,
  })
}

/**
 * Split loaded detail rows into top (IsVHL) and grid lines.
 * @param {object[]} loadedLines
 */
export function splitPaymentVoucherLines(loadedLines) {
  const all = loadedLines || []
  const top = all.find(isVhlLine)
  const grid = all.filter((l) => !isVhlLine(l))

  return {
    topLine: top
      ? { ...top, IsVHL: true, GLCL4CodeRef: null }
      : emptyTopDetailLine(),
    gridLines: grid.map((line, idx) => ({
      ...line,
      VrLNo: line.VrLNo || idx + 1,
      IsVHL: false,
    })),
  }
}

export function validateTopDetailLine(line, payConfig) {
  const errors = {}
  if (!Number(line?.GLCL4Code)) {
    errors.GLCL4Code = `${payConfig.headerAccountLabel} is required`
  }
  return errors
}

export function validatePaymentGridLines(lines, payConfig) {
  const errors = {}
  if (!lines?.length) {
    return { _form: 'Without detail data the document does not saved.' }
  }

  const userField = payConfig.userAmountField
  const otherField = userField === 'AmtDR' ? 'AmtCR' : 'AmtDR'

  lines.forEach((line) => {
    const lineErr = {}
    if (!Number(line.GLCL4Code)) lineErr.GLCL4Code = 'Account required'
    if (!line.Narration?.trim()) lineErr.Narration = 'Narration required'
    else if (line.Narration.length > 500) lineErr.Narration = 'Max 500 characters'

    const userAmt = Number(line[userField]) || 0
    const otherAmt = Number(line[otherField]) || 0

    if (userAmt <= 0) lineErr[userField] = payConfig.amountValidationMessage
    if (otherAmt > 0) lineErr[otherField] = 'Opposite amount must be zero'

    if (Object.keys(lineErr).length) errors[line._id] = lineErr
  })

  return errors
}

/**
 * Build XML rows: top synthetic line + grid lines (rpt_TG / legacy BPV save).
 * @param {object} topLine
 * @param {object[]} gridLines
 * @param {string} ttCode
 */
export function buildPaymentVoucherSaveLines(topLine, gridLines, ttCode) {
  const payConfig = getPaymentVoucherConfig(ttCode)
  if (!gridLines?.length) {
    throw new Error('Without detail data the document does not saved.')
  }

  const userField = payConfig.userAmountField
  const synField = payConfig.syntheticAmountField
  const otherField = userField === 'AmtDR' ? 'AmtCR' : 'AmtDR'

  const totalUser = gridLines.reduce((s, l) => s + (Number(l[userField]) || 0), 0)
  if (totalUser <= 0) {
    throw new Error('Sum of detail amounts must be greater than zero')
  }

  gridLines.forEach((line) => {
    const userAmt = Number(line[userField]) || 0
    const otherAmt = Number(line[otherField]) || 0
    if (userAmt <= 0) throw new Error(payConfig.amountValidationMessage)
    if (otherAmt > 0) throw new Error('Opposite amount must be zero on detail lines')
  })

  if (!Number(topLine.GLCL4Code)) {
    throw new Error(`${payConfig.headerAccountLabel} is required`)
  }

  const syntheticLine = {
    ...topLine,
    VrLNo: 0,
    IsVHL: true,
    GLCL4CodeRef: null,
    AmtDR: synField === 'AmtDR' ? totalUser : 0,
    AmtCR: synField === 'AmtCR' ? totalUser : 0,
  }

  const detailLines = gridLines.map((line, idx) => ({
    ...line,
    VrLNo: idx + 1,
    IsVHL: false,
    GLCL4CodeRef: Number(topLine.GLCL4Code) || 0,
    AmtDR: userField === 'AmtDR' ? Number(line.AmtDR) || 0 : 0,
    AmtCR: userField === 'AmtCR' ? Number(line.AmtCR) || 0 : 0,
  }))

  return [syntheticLine, ...detailLines]
}

export function filterAccountsByGlcl3Type(accounts, glcl3Type) {
  const want = String(glcl3Type || '').toUpperCase()
  return (accounts || []).filter(
    (a) => String(a.glcl3Type || '').toUpperCase() === want
  )
}

export function renumberGridLines(lines) {
  return (lines || []).map((line, idx) => ({
    ...line,
    VrLNo: idx + 1,
  }))
}

export function appendGridLine(lines) {
  return [
    ...lines,
    emptyVoucherLine({
      VrLNo: nextLineNumber(lines),
      IsVHL: false,
      AmtDR: '',
      AmtCR: '',
    }),
  ]
}
