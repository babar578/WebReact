/**
 * Shared GL voucher model — MdltSTG_VrM / MdltSTG_VrD (all TTCode types).
 * Pass a registry config from voucherRegistry.js for type-specific defaults.
 */

import { toDateInputValue, toOptionalDateInputValue } from './CurrencyModel'
import { getDefaultVoucherDate } from '../utils/fyDates'

export const BASE_CURRENCY_CODE = 1

let lineIdCounter = 0

export function newLineId() {
  lineIdCounter += 1
  return `line-${Date.now()}-${lineIdCounter}`
}

/** Empty detail line for the voucher grid */
export function emptyVoucherLine(overrides = {}) {
  const today = new Date().toISOString().slice(0, 10)
  return {
    _id: newLineId(),
    VrLNo: 0,
    GLCL4Code: 0,
    GLCL4Name: '',
    GLCL4Abbr: '',
    Narration: '',
    AmtDR: '',
    AmtCR: '',
    DeptCode: 0,
    DeptName: '',
    EmpCode: 0,
    EmpName: '',
    ChqNo: '',
    ChqDate: today,
    InvNo: '',
    InvDate: today,
    IsVHL: false,
    GLCL4CodeRef: 0,
    ...overrides,
  }
}

/**
 * Empty voucher header — add mode defaults.
 * @param {import('../constants/voucherRegistry').VoucherTypeConfig} config
 * @param {{ fyCode?: number, financialYear?: object }} [ctx]
 */
export function emptyVoucherHeader(config, ctx = {}) {
  const defaultDate = getDefaultVoucherDate(ctx.financialYear)
  return {
    VrNo: 0,
    VrNoF: config.defaultVrNoF,
    VrDate: defaultDate,
    DueDate: defaultDate,
    DocDate: '',
    FYCode: ctx.fyCode ?? 0,
    TTCode: config.ttCode,
    CurCode: BASE_CURRENCY_CODE,
    CurName: '',
    ExRate: 1,
    DocNo: '',
    Remarks: '',
    IsOpVr: false,
    IsLocked: false,
    IsPosted: false,
    UName: '',
    MachID: 'WEB',
    UNameLM: '',
    MachIDLM: '',
    PrnCntr: 0,
  }
}

/** Normalize voucher header from GettSTGVrSHAsync */
export function normalizeVoucherHeader(raw, config) {
  if (!raw) return emptyVoucherHeader(config)

  const docNo = String(raw.DocNo || raw.docNo || '').trim()

  return {
    VrNo: raw.VrNo ?? raw.vrNo ?? 0,
    VrNoF: raw.VrNoF || raw.vrNoF || config.defaultVrNoF,
    VrDate: toDateInputValue(raw.VrDate ?? raw.vrDate),
    DueDate: toDateInputValue(raw.DueDate ?? raw.dueDate),
    DocDate: docNo ? toOptionalDateInputValue(raw.DocDate ?? raw.docDate) : '',
    FYCode: raw.FYCode ?? raw.fyCode ?? 0,
    TTCode: raw.TTCode || raw.ttCode || config.ttCode,
    CurCode: raw.CurCode ?? raw.curCode ?? BASE_CURRENCY_CODE,
    CurName: raw.CurName || raw.curName || '',
    ExRate: raw.ExRate ?? raw.exRate ?? 1,
    DocNo: raw.DocNo || raw.docNo || '',
    Remarks: raw.Remarks || raw.remarks || '',
    IsOpVr: raw.IsOpVr ?? raw.isOpVr ?? false,
    IsLocked: raw.IsLocked ?? raw.isLocked ?? false,
    IsPosted: raw.IsPosted ?? raw.isPosted ?? false,
    AmtDR: raw.AmtDR ?? raw.amtDR ?? 0,
    AmtCR: raw.AmtCR ?? raw.amtCR ?? 0,
    UName: raw.UName || raw.uName || '',
    MachID: raw.MachID || raw.machID || 'WEB',
    UNameLM: raw.UNameLM || raw.uNameLM || '',
    MachIDLM: raw.MachIDLM || raw.machIDLM || '',
    PrnCntr: raw.PrnCntr ?? raw.prnCntr ?? 0,
  }
}

function pickField(raw, ...keys) {
  for (const key of keys) {
    if (raw[key] !== undefined && raw[key] !== null) return raw[key]
  }
  return undefined
}

/** Map GettSTGVrSAsync detail row → line */
export function normalizeVoucherLine(raw) {
  if (!raw) return emptyVoucherLine()

  const glcl4Code = pickField(raw, 'GLCL4Code', 'glcL4Code', 'glcl4Code') ?? 0
  const glcl4Name = pickField(raw, 'GLCL4Name', 'glcL4Name', 'glcl4Name') || ''
  const glcl4Abbr = pickField(raw, 'GLCL4Abbr', 'glcL4Abbr', 'glcl4Abbr') || ''

  return emptyVoucherLine({
    VrLNo: pickField(raw, 'VrLNo', 'vrLNo') ?? 0,
    GLCL4Code: glcl4Code,
    GLCL4Name: glcl4Name,
    GLCL4Abbr: glcl4Abbr,
    Narration: pickField(raw, 'Narration', 'narration') || '',
    AmtDR: pickField(raw, 'AmtDR', 'amtDR') ?? '',
    AmtCR: pickField(raw, 'AmtCR', 'amtCR') ?? '',
    DeptCode: pickField(raw, 'DeptCode', 'deptCode') ?? 0,
    DeptName: pickField(raw, 'DeptName', 'deptName') || '',
    EmpCode: pickField(raw, 'EmpCode', 'empCode') ?? 0,
    EmpName: pickField(raw, 'EmpName', 'empName') || '',
    ChqNo: pickField(raw, 'ChqNo', 'chqNo') || '',
    ChqDate: toDateInputValue(pickField(raw, 'ChqDate', 'chqDate')),
    InvNo: pickField(raw, 'InvNo', 'invNo') || '',
    InvDate: toDateInputValue(pickField(raw, 'InvDate', 'invDate')),
    IsVHL: pickField(raw, 'IsVHL', 'isVHL') ?? false,
    GLCL4CodeRef: pickField(raw, 'GLCL4CodeRef', 'glcL4CodeRef', 'glcl4CodeRef') ?? 0,
  })
}

export function enrichVoucherLinesFromLookups(lines, { accounts = [], departments = [], employees = [] } = {}) {
  if (!lines?.length) return lines

  const acctMap = new Map(accounts.map((a) => [Number(a.code), a]))
  const deptMap = new Map(departments.map((d) => [Number(d.code), d]))
  const empMap = new Map(employees.map((e) => [Number(e.code), e]))

  return lines.map((line) => {
    let next = line
    const glCode = Number(line.GLCL4Code) || 0
    const acct = glCode ? acctMap.get(glCode) : null
    if (acct && (!line.GLCL4Name || !line.GLCL4Abbr)) {
      next = {
        ...next,
        GLCL4Name: line.GLCL4Name || acct.name || '',
        GLCL4Abbr: line.GLCL4Abbr || acct.abbr || '',
      }
    }

    const deptCode = Number(line.DeptCode) || 0
    const dept = deptCode ? deptMap.get(deptCode) : null
    if (dept && !line.DeptName) {
      next = { ...next, DeptName: dept.name || '' }
    }

    const empCode = Number(line.EmpCode) || 0
    const emp = empCode ? empMap.get(empCode) : null
    if (emp && !line.EmpName) {
      next = { ...next, EmpName: emp.name || '' }
    }

    return next
  })
}

export function formatAccountLabel(code, name, abbr) {
  const c = Number(code) || 0
  if (!c) return ''
  if (abbr && name) return `${c} | ${abbr} | ${name}`
  if (name) return `${c} | ${name}`
  return String(c)
}

export function nextLineNumber(lines) {
  const max = (lines || []).reduce((m, l) => Math.max(m, Number(l.VrLNo) || 0), 0)
  return max + 1
}

function toApiDateTime(value) {
  if (!value) return '0001-01-01T00:00:00'
  const str = String(value)
  if (str.includes('T')) return str.slice(0, 19)
  return `${str.slice(0, 10)}T00:00:00`
}

/** Build pMdltSTG_Vr for SaveUpdatetSTG_VrMAsync */
export function toMdltSTG_Vr(header, config, { audit = {}, xmlVrDetl = '' } = {}) {
  return {
    vrNo: Number(header.VrNo) || 0,
    vrNoF: header.VrNoF || config.defaultVrNoF,
    vrDate: toApiDateTime(header.VrDate),
    dueDate: toApiDateTime(header.DueDate),
    fyCode: Number(header.FYCode) || 0,
    ttCode: config.ttCode,
    curCode: Number(header.CurCode) || BASE_CURRENCY_CODE,
    exRate: Number(header.ExRate) || 0,
    docNo: (header.DocNo || '').trim(),
    docDate: header.DocDate ? toApiDateTime(header.DocDate) : '0001-01-01T00:00:00',
    remarks: (header.Remarks || '').trim(),
    isOpVr: Boolean(header.IsOpVr),
    isLocked: Boolean(header.IsLocked),
    isPosted: Boolean(header.IsPosted),
    uName: audit.uName ?? header.UName ?? '',
    machID: audit.machID ?? header.MachID ?? 'WEB',
    uNameLM: audit.uNameLM ?? header.UNameLM ?? '',
    machIDLM: audit.machIDLM ?? header.MachIDLM ?? '',
    xmlVrDetl,
  }
}

export function sumLineAmounts(lines) {
  const debit = (lines || []).reduce((s, l) => s + (Number(l.AmtDR) || 0), 0)
  const credit = (lines || []).reduce((s, l) => s + (Number(l.AmtCR) || 0), 0)
  return { debit, credit, balanced: Math.abs(debit - credit) < 0.0001 }
}

/** Row status class for list grid coloring */
export function getVoucherRowStatusClass(row) {
  const locked = Boolean(row.IsLocked)
  const posted = Boolean(row.IsPosted)
  if (locked && posted) return 'data-table__row--ajv-complete'
  if (locked || posted) return 'data-table__row--ajv-locked-or-posted'
  return 'data-table__row--ajv-draft'
}
