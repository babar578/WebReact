/**
 * Purchase model — MdltTI_SPM header + MdltTI_SPD detail lines.
 */

import { toDateInputValue, toOptionalDateInputValue } from './CurrencyModel'
import { getDefaultVoucherDate } from '../utils/fyDates'
import { getDefaultSaleTypeForConfig, normalizeSaleType } from '../constants/saleTypes'

export const BASE_CURRENCY_CODE = 1

let lineIdCounter = 0

export function newLineId() {
  lineIdCounter += 1
  return `pline-${Date.now()}-${lineIdCounter}`
}

/** Empty detail line for the purchase grid */
export function emptyPurchaseLine(overrides = {}) {
  return {
    _id: newLineId(),
    SPInvLNo: 0,
    SPInvNoRef: 0,
    SPInvLNoRef: 0,
    SPInvNoFRef: '',
    SPInvDateRef: '',
    IMCL4Code: 0,
    IMCL4Name: '',
    IMCL4Desc: '',
    UnitName: '',
    IsFracQtyAllow: false,
    IsSrNoRequired: false,
    PricePurchase: 0,
    Qty: '',
    QtyFOC: '',
    QtyCleared: '',
    xQtyBal: 0,
    Rate: '',
    DiscPer: '',
    TaxCodeGST: 0,
    TaxNameGST: '',
    TaxPerGST: 0,
    Freight: '',
    DeptCode: 0,
    DeptName: '',
    EmpCode: 0,
    EmpName: '',
    GradeCode: 0,
    GradeName: '',
    BatchNo: '',
    LotNo: '',
    SrNo: '',
    ImageUrl: '',
    xAmtGross: 0,
    xDiscAmt: 0,
    xDiscAmtH: 0,
    xDiscAmtTotal: 0,
    xAmtGrossAfterDisc: 0,
    xGSTAmt: 0,
    xFreightH: 0,
    xFreightTotal: 0,
    xWHTAmt: 0,
    xAmtNet: 0,
    ...overrides,
  }
}

/**
 * Empty purchase header — add mode defaults.
 * @param {import('../constants/purchaseRegistry').PurchaseTypeConfig} config
 * @param {{ fyCode?: number, financialYear?: object, shopCode?: number }} [ctx]
 */
export function emptyPurchaseHeader(config, ctx = {}) {
  const defaultDate = getDefaultVoucherDate(ctx.financialYear)
  return {
    SPInvNo: 0,
    SPInvNoF: config.defaultSpInvNoF,
    SPInvDate: defaultDate,
    RefDate: defaultDate,
    DueDate: defaultDate,
    DocNo: '',
    DocDate: '',
    StoreCode: 0,
    StoreName: '',
    FYCode: ctx.fyCode ?? 0,
    TTCode: config.ttCode,
    CurCode: BASE_CURRENCY_CODE,
    CurName: '',
    CurAbbr: '',
    ExRate: 1,
    CPerson: '',
    PAddress: '',
    NTNNo: '',
    GSTNo: '',
    CNICNo: '',
    Mobile: '',
    Phone: '',
    Email: '',
    DiscAmtM: '',
    FreightM: '',
    Remarks: '',
    IsCash: config.isCash,
    IsPOS: Boolean(ctx.isPos),
    GLCL4Code: 0,
    GLCL4Name: '',
    GLCL4Abbr: '',
    ShopCode: ctx.shopCode ?? 0,
    ShopName: '',
    RefDocNo: 0,
    RefDocNoF: '',
    SaleType: getDefaultSaleTypeForConfig(config),
    IsLocked: false,
    IsPosted: false,
    PrnCntr: 0,
    UName: '',
    MachID: 'WEB',
    xAmtNet: 0,
    xAmtNetBase: 0,
  }
}

function pickField(raw, ...keys) {
  for (const key of keys) {
    if (raw[key] !== undefined && raw[key] !== null) return raw[key]
  }
  return undefined
}

/** Normalize header from GettTI_SPHAsync */
export function normalizePurchaseHeader(raw, config) {
  if (!raw) return emptyPurchaseHeader(config)

  const docNo = String(raw.DocNo || raw.docNo || '').trim()

  return {
    SPInvNo: pickField(raw, 'SPInvNo', 'spInvNo') ?? 0,
    SPInvNoF: pickField(raw, 'SPInvNoF', 'spInvNoF') || config.defaultSpInvNoF,
    SPInvDate: toDateInputValue(pickField(raw, 'SPInvDate', 'spInvDate')),
    RefDate: toDateInputValue(pickField(raw, 'RefDate', 'refDate')),
    DueDate: toDateInputValue(pickField(raw, 'DueDate', 'dueDate')),
    DocNo: docNo,
    DocDate: docNo ? toOptionalDateInputValue(pickField(raw, 'DocDate', 'docDate')) : '',
    StoreCode: pickField(raw, 'StoreCode', 'storeCode') ?? 0,
    StoreName: pickField(raw, 'StoreName', 'storeName', 'Store') || '',
    FYCode: pickField(raw, 'FYCode', 'fyCode') ?? 0,
    TTCode: pickField(raw, 'TTCode', 'ttCode') || config.ttCode,
    CurCode: pickField(raw, 'CurCode', 'curCode') ?? BASE_CURRENCY_CODE,
    CurName: pickField(raw, 'CurName', 'curName') || '',
    CurAbbr: pickField(raw, 'CurAbbr', 'curAbbr') || '',
    ExRate: pickField(raw, 'ExRate', 'exRate') ?? 1,
    CPerson: pickField(raw, 'CPerson', 'cPerson') || '',
    PAddress: pickField(raw, 'PAddress', 'pAddress') || '',
    NTNNo: pickField(raw, 'NTNNo', 'ntnNo') || '',
    GSTNo: pickField(raw, 'GSTNo', 'gstNo') || '',
    CNICNo: pickField(raw, 'CNICNo', 'cnicNo') || '',
    Mobile: pickField(raw, 'Mobile', 'mobile') || '',
    Phone: pickField(raw, 'Phone', 'phone') || '',
    Email: pickField(raw, 'Email', 'email') || '',
    DiscAmtM: pickField(raw, 'DiscAmtM', 'discAmtM') ?? '',
    FreightM: pickField(raw, 'FreightM', 'freightM') ?? '',
    Remarks: pickField(raw, 'Remarks', 'remarks') || '',
    IsCash: pickField(raw, 'IsCash', 'isCash') ?? config.isCash,
    IsPOS: pickField(raw, 'IsPOS', 'isPOS') ?? false,
    GLCL4Code: pickField(raw, 'GLCL4Code', 'glcL4Code', 'glcl4Code') ?? 0,
    GLCL4Name: pickField(raw, 'GLCL4Name', 'glcL4Name', 'glcl4Name') || '',
    GLCL4Abbr: pickField(raw, 'GLCL4Abbr', 'glcL4Abbr', 'glcl4Abbr') || '',
    ShopCode: pickField(raw, 'ShopCode', 'shopCode') ?? 0,
    ShopName: pickField(raw, 'ShopName', 'shopName') || '',
    RefDocNo: pickField(raw, 'RefDocNo', 'refDocNo') ?? 0,
    RefDocNoF: pickField(raw, 'RefDocNoF', 'refDocNoF') || '',
    SaleType: normalizeSaleType(
      pickField(raw, 'SaleType', 'saleType'),
      getDefaultSaleTypeForConfig(config)
    ),
    IsLocked: pickField(raw, 'IsLocked', 'isLocked') ?? false,
    IsPosted: pickField(raw, 'IsPosted', 'isPosted') ?? false,
    PrnCntr: pickField(raw, 'PrnCntr', 'prnCntr') ?? 0,
    UName: pickField(raw, 'UName', 'uName') || '',
    MachID: pickField(raw, 'MachID', 'machID') || 'WEB',
    xAmtNet: pickField(raw, 'xAmtNet', 'xamtNet') ?? 0,
    xAmtNetBase: pickField(raw, 'xAmtNetBase', 'xamtNetBase') ?? 0,
  }
}

/** Map detail row → line */
export function normalizePurchaseLine(raw, { isReturn = false } = {}) {
  if (!raw) return emptyPurchaseLine()

  const qty = pickField(raw, 'Qty', 'qty') ?? 0
  const xQtyBal = pickField(raw, 'xQtyBal', 'xqtyBal') ?? qty

  return emptyPurchaseLine({
    SPInvLNo: pickField(raw, 'SPInvLNo', 'spInvLNo') ?? 0,
    SPInvNoRef: pickField(raw, 'SPInvNoRef', 'spInvNoRef') ?? 0,
    SPInvLNoRef: pickField(raw, 'SPInvLNoRef', 'spInvLNoRef') ?? 0,
    SPInvNoFRef: pickField(raw, 'SPInvNoFRef', 'spInvNoFRef') || '',
    SPInvDateRef: toDateInputValue(pickField(raw, 'SPInvDateRef', 'spInvDateRef')),
    IMCL4Code: pickField(raw, 'IMCL4Code', 'imcL4Code', 'imcl4Code') ?? 0,
    IMCL4Name: pickField(raw, 'IMCL4Name', 'imcL4Name', 'imcl4Name') || '',
    IMCL4Desc: pickField(raw, 'IMCL4Desc', 'imcL4Desc', 'imcl4Desc') || '',
    UnitName: pickField(raw, 'UnitName', 'unitName') || '',
    IsFracQtyAllow: pickField(raw, 'IsFracQtyAllow', 'isFracQtyAllow') ?? false,
    IsSrNoRequired: pickField(raw, 'IsSrNoRequired', 'isSrNoRequired') ?? false,
    PricePurchase: pickField(raw, 'PricePurchase', 'pricePurchase') ?? 0,
    Qty: qty,
    QtyFOC: pickField(raw, 'QtyFOC', 'qtyFOC') ?? '',
    QtyCleared: pickField(raw, 'QtyCleared', 'qtyCleared') ?? '',
    xQtyBal,
    Rate: pickField(raw, 'Rate', 'rate') ?? '',
    DiscPer: pickField(raw, 'DiscPer', 'discPer') ?? '',
    TaxCodeGST: pickField(raw, 'TaxCodeGST', 'taxCodeGST') ?? 0,
    TaxNameGST: pickField(raw, 'TaxNameGST', 'taxNameGST') || '',
    TaxPerGST: pickField(raw, 'TaxPerGST', 'taxPerGST') ?? 0,
    Freight: pickField(raw, 'Freight', 'freight') ?? '',
    DeptCode: pickField(raw, 'DeptCode', 'deptCode') ?? 0,
    DeptName: pickField(raw, 'DeptName', 'deptName') || '',
    EmpCode: pickField(raw, 'EmpCode', 'empCode') ?? 0,
    EmpName: pickField(raw, 'EmpName', 'empName') || '',
    GradeCode: pickField(raw, 'GradeCode', 'gradeCode') ?? 0,
    GradeName: pickField(raw, 'GradeName', 'gradeName') || '',
    BatchNo: pickField(raw, 'BatchNo', 'batchNo') || '',
    LotNo: pickField(raw, 'LotNo', 'lotNo') || '',
    SrNo: pickField(raw, 'SrNo', 'srNo') || '',
    xAmtGross: pickField(raw, 'xAmtGross', 'xamtGross') ?? 0,
    xDiscAmt: pickField(raw, 'xDiscAmt', 'xdiscAmt') ?? 0,
    xDiscAmtH: pickField(raw, 'xDiscAmtH', 'xdiscAmtH') ?? 0,
    xDiscAmtTotal: pickField(raw, 'xDiscAmtTotal', 'xdiscAmtTotal') ?? 0,
    xAmtGrossAfterDisc: pickField(raw, 'xAmtGrossAfterDisc', 'xamtGrossAfterDisc') ?? 0,
    xGSTAmt: pickField(raw, 'xGSTAmt', 'xgstAmt') ?? 0,
    xFreightH: pickField(raw, 'xFreightH', 'xfreightH') ?? 0,
    xFreightTotal: pickField(raw, 'xFreightTotal', 'xfreightTotal') ?? 0,
    xWHTAmt: pickField(raw, 'xWHTAmt', 'xwhtAmt') ?? 0,
    xAmtNet: pickField(raw, 'xAmtNet', 'xamtNet') ?? 0,
  })
}

export function nextLineNumber(lines) {
  const max = (lines || []).reduce((m, l) => Math.max(m, Number(l.SPInvLNo) || 0), 0)
  return max + 1
}

function toApiDateTime(value) {
  if (!value) return '0001-01-01T00:00:00'
  const str = String(value)
  if (str.includes('T')) return str.slice(0, 19)
  return `${str.slice(0, 10)}T00:00:00`
}

/** Build pMdltTI_SPM for SaveUpdatetTI_SPAsync */
export function toMdltTI_SPM(header, config, { audit = {}, xmlVrDetl = '' } = {}) {
  return {
    spInvNo: Number(header.SPInvNo) || 0,
    spInvNoF: header.SPInvNoF || config.defaultSpInvNoF,
    spInvDate: toApiDateTime(header.SPInvDate),
    refDate: toApiDateTime(header.RefDate),
    dueDate: toApiDateTime(header.DueDate),
    docNo: (header.DocNo || '').trim(),
    docDate: header.DocDate ? toApiDateTime(header.DocDate) : '0001-01-01T00:00:00',
    shopCode: Number(header.ShopCode) || 0,
    storeCode: Number(header.StoreCode) || 0,
    fyCode: Number(header.FYCode) || 0,
    ttCode: config.ttCode,
    curCode: Number(header.CurCode) || BASE_CURRENCY_CODE,
    exRate: Number(header.ExRate) || 1,
    isCash: Boolean(config.isCash),
    saleType: normalizeSaleType(header.SaleType, getDefaultSaleTypeForConfig(config)),
    glcL4Code: Number(header.GLCL4Code) || 0,
    cPerson: (header.CPerson || '').trim(),
    discAmtM: Number(header.DiscAmtM) || 0,
    freightM: Number(header.FreightM) || 0,
    isPOS: Boolean(header.IsPOS),
    refDocNo: Number(header.RefDocNo) || 0,
    refDocNoF: (header.RefDocNoF || '').trim(),
    remarks: (header.Remarks || '').trim(),
    isLocked: Boolean(header.IsLocked),
    isPosted: Boolean(header.IsPosted),
    uName: audit.uName ?? header.UName ?? '',
    machID: audit.machID ?? header.MachID ?? 'WEB',
    xmlVrDetl,
  }
}

/** Row status class for list grid coloring (reuses AJV palette) */
export function getPurchaseRowStatusClass(row) {
  const locked = Boolean(row.IsLocked)
  const posted = Boolean(row.IsPosted)
  if (locked && posted) return 'data-table__row--ajv-complete'
  if (locked || posted) return 'data-table__row--ajv-locked-or-posted'
  return 'data-table__row--ajv-draft'
}

/** Split flat GettTI_SPSSAsync rows into header + lines */
export function splitHeaderAndLines(flatRows, spInvNo, config) {
  const no = Number(spInvNo)
  const matches = (flatRows || []).filter((r) => Number(r.SPInvNo ?? r.spInvNo) === no)
  if (!matches.length) return null

  const header = normalizePurchaseHeader(matches[0], config)
  const lines = matches
    .filter((r) => Number(r.SPInvLNo ?? r.spInvLNo) > 0)
    .map((r) => normalizePurchaseLine(r, { isReturn: config.isReturn }))
    .sort((a, b) => (a.SPInvLNo || 0) - (b.SPInvLNo || 0))

  return { header, lines }
}
