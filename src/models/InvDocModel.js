/**
 * Inventory store document model — MdltSTI_IDM header + MdltSTI_IDD detail.
 */

import { toDateInputValue } from './CurrencyModel'
import { getDefaultVoucherDate } from '../utils/fyDates'

export const BASE_CURRENCY_CODE = 1

let lineIdCounter = 0

export function newInvLineId() {
  lineIdCounter += 1
  return `iline-${Date.now()}-${lineIdCounter}`
}

export function nextInvLineNumber(lines) {
  const max = (lines || []).reduce((m, l) => Math.max(m, Number(l.InvDocLNo) || 0), 0)
  return max + 1
}

function pickField(raw, ...keys) {
  for (const key of keys) {
    if (raw[key] !== undefined && raw[key] !== null) return raw[key]
  }
  return undefined
}

/** Empty detail line for the inventory grid */
export function emptyInvDocLine(overrides = {}) {
  return {
    _id: newInvLineId(),
    InvDocNo: 0,
    InvDocLNo: 0,
    InvDocNoRef: 0,
    InvDocNoFRef: '',
    InvDocDateRef: '',
    InvDocLNoRef: 0,
    IMCL4Code: 0,
    IMCL4Image: '',
    IMCL4Name: '',
    IMCL4Desc: '',
    UnitName: '',
    UOM: '',
    IsFracQtyAllow: false,
    IsSrNoRequired: false,
    Qty: '',
    QtyCleared: 0,
    xQtyBal: 0,
    Rate: '',
    xAmtGross: 0,
    xAmtGrossBase: 0,
    DeptCode: 0,
    DeptName: '',
    ShopCode: 0,
    ShopName: '',
    EmpCode: 0,
    EmpName: '',
    GradeCode: 0,
    GradeName: '',
    xRatio: 0,
    DiscPer: '',
    xDiscAmount: 0,
    xGlobalDisc: 0,
    xAmtGrossAfterDisc: 0,
    Freight: '',
    xNetAmount: 0,
    BatchNo: '',
    LotNo: '',
    SrNo: '',
    IsWaste: false,
    RateInv: 0,
    RateInvBase: 0,
    InvTrnNo: 0,
    ...overrides,
  }
}

/**
 * Empty inventory header — add mode defaults.
 * @param {import('../constants/inventoryStoreRegistry').InventoryStoreTypeConfig} config
 * @param {{ fyCode?: number, financialYear?: object }} [ctx]
 */
export function emptyInvDocHeader(config, ctx = {}) {
  const defaultDate = getDefaultVoucherDate(ctx.financialYear)
  return {
    InvDocNo: 0,
    InvDocNoF: config.defaultInvDocNoF,
    InvDocNoFa: '',
    InvDocNoFb: '',
    InvDocDate: defaultDate,
    InvDocDateRef: defaultDate,
    StoreCode: 0,
    StoreName: '',
    StoreCodeRef: 0,
    StoreNameRef: '',
    FYCode: ctx.fyCode ?? 0,
    FYName: '',
    TTCode: config.ttCode,
    TTName: config.label,
    CurCodeDflt: BASE_CURRENCY_CODE,
    CurNameDflt: '',
    CurAbbrDflt: '',
    CurCode: BASE_CURRENCY_CODE,
    CurName: '',
    CurAbbr: '',
    ExRate: 1,
    Remarks: '',
    IsLocked: false,
    IsPosted: false,
    UNamePosted: '',
    MachIDPosted: '',
    ETimePosted: '',
    PrnCntr: 0,
    InvDocNoRef: 0,
    InvDocNoFRef: '',
    InvDocLNoRef: 0,
    VrDetl: '',
    UID: '',
    UName: '',
    MachID: 'WEB',
    UNameLM: '',
    MachIDLM: '',
    xSumGrossAmt: 0,
    xSumDistAmt: 0,
    xSumGrossAmtAftrDist: 0,
    xSumFreight: 0,
    xSumNetAmt: 0,
  }
}

/** Normalize header from GettSTI_IDHAsync / flat join */
export function normalizeInvDocHeader(raw, config) {
  if (!raw) return emptyInvDocHeader(config)

  return {
    InvDocNo: pickField(raw, 'InvDocNo', 'invDocNo') ?? 0,
    InvDocNoF: pickField(raw, 'InvDocNoF', 'invDocNoF') || config.defaultInvDocNoF,
    InvDocNoFa: pickField(raw, 'InvDocNoFa', 'invDocNoFa') || '',
    InvDocNoFb: pickField(raw, 'InvDocNoFb', 'invDocNoFb') || '',
    InvDocDate: toDateInputValue(pickField(raw, 'InvDocDate', 'invDocDate')),
    InvDocDateRef: toDateInputValue(
      pickField(raw, 'InvDocDateRef', 'invDocDateRef', 'RefDate', 'refDate')
    ),
    StoreCode: pickField(raw, 'StoreCode', 'storeCode') ?? 0,
    StoreName: pickField(raw, 'StoreName', 'storeName', 'Store') || '',
    StoreCodeRef: pickField(raw, 'StoreCodeRef', 'storeCodeRef') ?? 0,
    StoreNameRef: pickField(raw, 'StoreNameRef', 'storeNameRef') || '',
    FYCode: pickField(raw, 'FYCode', 'fyCode') ?? 0,
    FYName: pickField(raw, 'FYName', 'fyName') || '',
    TTCode: pickField(raw, 'TTCode', 'ttCode') || config.ttCode,
    TTName: pickField(raw, 'TTName', 'ttName') || config.label,
    CurCodeDflt: pickField(raw, 'CurCodeDflt', 'curCodeDflt') ?? BASE_CURRENCY_CODE,
    CurNameDflt: pickField(raw, 'CurNameDflt', 'curNameDflt') || '',
    CurAbbrDflt: pickField(raw, 'CurAbbrDflt', 'curAbbrDflt') || '',
    CurCode: pickField(raw, 'CurCode', 'curCode') ?? BASE_CURRENCY_CODE,
    CurName: pickField(raw, 'CurName', 'curName') || '',
    CurAbbr: pickField(raw, 'CurAbbr', 'curAbbr') || '',
    ExRate: pickField(raw, 'ExRate', 'exRate') ?? 1,
    Remarks: pickField(raw, 'Remarks', 'remarks') || '',
    IsLocked: Boolean(pickField(raw, 'IsLocked', 'isLocked')),
    IsPosted: Boolean(pickField(raw, 'IsPosted', 'isPosted')),
    UNamePosted: pickField(raw, 'UNamePosted', 'uNamePosted') || '',
    MachIDPosted: pickField(raw, 'MachIDPosted', 'machIDPosted') || '',
    ETimePosted: pickField(raw, 'ETimePosted', 'eTimePosted') || '',
    PrnCntr: pickField(raw, 'PrnCntr', 'prnCntr') ?? 0,
    InvDocNoRef: pickField(raw, 'InvDocNoRef', 'invDocNoRef') ?? 0,
    InvDocNoFRef: pickField(raw, 'InvDocNoFRef', 'invDocNoFRef') || '',
    InvDocLNoRef: pickField(raw, 'InvDocLNoRef', 'invDocLNoRef') ?? 0,
    VrDetl: pickField(raw, 'VrDetl', 'vrDetl') || '',
    UID: pickField(raw, 'UID', 'uid') || '',
    UName: pickField(raw, 'UName', 'uName') || '',
    MachID: pickField(raw, 'MachID', 'machID') || 'WEB',
    UNameLM: pickField(raw, 'UNameLM', 'uNameLM') || '',
    MachIDLM: pickField(raw, 'MachIDLM', 'machIDLM') || '',
    xSumGrossAmt: Number(pickField(raw, 'xSumGrossAmt', 'XSumGrossAmt')) || 0,
    xSumDistAmt: Number(pickField(raw, 'xSumDistAmt', 'XSumDistAmt')) || 0,
    xSumGrossAmtAftrDist: Number(pickField(raw, 'xSumGrossAmtAftrDist', 'XSumGrossAmtAftrDist')) || 0,
    xSumFreight: Number(pickField(raw, 'xSumFreight', 'XSumFreight')) || 0,
    xSumNetAmt: Number(pickField(raw, 'xSumNetAmt', 'XSumNetAmt')) || 0,
  }
}

/** Normalize detail line from flat GettSTI_IDAsync */
export function normalizeInvDocLine(raw) {
  if (!raw) return emptyInvDocLine()

  return emptyInvDocLine({
    InvDocNo: pickField(raw, 'InvDocNo', 'invDocNo') ?? 0,
    InvDocLNo: pickField(raw, 'InvDocLNo', 'invDocLNo') ?? 0,
    InvDocNoRef: pickField(raw, 'InvDocNoRef', 'invDocNoRef') ?? 0,
    InvDocNoFRef: pickField(raw, 'InvDocNoFRef', 'invDocNoFRef') || '',
    InvDocDateRef: toDateInputValue(pickField(raw, 'InvDocDateRef', 'invDocDateRef')),
    InvDocLNoRef: pickField(raw, 'InvDocLNoRef', 'invDocLNoRef') ?? 0,
    IMCL4Code: pickField(raw, 'IMCL4Code', 'imcl4Code', 'IMC L4Code') ?? 0,
    IMCL4Image: pickField(raw, 'IMCL4Image', 'imcl4Image') || '',
    IMCL4Name: pickField(raw, 'IMCL4Name', 'imcl4Name') || '',
    IMCL4Desc: pickField(raw, 'IMCL4Desc', 'imcl4Desc') || '',
    UnitName: pickField(raw, 'UnitName', 'unitName') || '',
    UOM: pickField(raw, 'UOM', 'uom') || '',
    IsFracQtyAllow: Boolean(pickField(raw, 'IsFracQtyAllow', 'isFracQtyAllow')),
    IsSrNoRequired: Boolean(pickField(raw, 'IsSrNoRequired', 'isSrNoRequired')),
    Qty: pickField(raw, 'Qty', 'qty') ?? '',
    QtyCleared: pickField(raw, 'QtyCleared', 'qtyCleared') ?? 0,
    xQtyBal: Number(pickField(raw, 'xQtyBal', 'XQtyBal')) || 0,
    Rate: pickField(raw, 'Rate', 'rate') ?? '',
    DeptCode: pickField(raw, 'DeptCode', 'deptCode') ?? 0,
    DeptName: pickField(raw, 'DeptName', 'deptName') || '',
    ShopCode: pickField(raw, 'ShopCode', 'shopCode') ?? 0,
    ShopName: pickField(raw, 'ShopName', 'shopName') || '',
    EmpCode: pickField(raw, 'EmpCode', 'empCode') ?? 0,
    EmpName: pickField(raw, 'EmpName', 'empName') || '',
    GradeCode: pickField(raw, 'GradeCode', 'gradeCode') ?? 0,
    GradeName: pickField(raw, 'GradeName', 'gradeName') || '',
    DiscPer: pickField(raw, 'DiscPer', 'discPer') ?? '',
    Freight: pickField(raw, 'Freight', 'freight') ?? '',
    BatchNo: pickField(raw, 'BatchNo', 'batchNo') || '',
    LotNo: pickField(raw, 'LotNo', 'lotNo') || '',
    SrNo: pickField(raw, 'SrNo', 'srNo') || '',
    IsWaste: Boolean(pickField(raw, 'IsWaste', 'isWaste')),
    RateInv: pickField(raw, 'RateInv', 'rateInv') ?? 0,
    RateInvBase: pickField(raw, 'RateInvBase', 'rateInvBase') ?? 0,
    InvTrnNo: pickField(raw, 'InvTrnNo', 'invTrnNo') ?? 0,
    xAmtGross: Number(pickField(raw, 'xAmtGross', 'XAmtGross')) || 0,
    xDiscAmount: Number(pickField(raw, 'xDiscAmount', 'XDiscAmount', 'xDiscAmt')) || 0,
    xGlobalDisc: Number(pickField(raw, 'xGlobalDisc', 'XGlobalDisc')) || 0,
    xAmtGrossAfterDisc: Number(pickField(raw, 'xAmtGrossAfterDisc', 'XAmtGrossAfterDisc')) || 0,
    xNetAmount: Number(pickField(raw, 'xNetAmount', 'XNetAmount', 'xAmtNet')) || 0,
  })
}

/** Split flat GettSTI_IDAsync rows into header + lines */
export function splitInvHeaderAndLines(flatRows, invDocNo, config) {
  const no = Number(invDocNo)
  const matches = (flatRows || []).filter((r) => Number(r.InvDocNo ?? r.invDocNo) === no)
  if (!matches.length) return null

  const header = normalizeInvDocHeader(matches[0], config)
  const lines = matches
    .filter((r) => Number(r.InvDocLNo ?? r.invDocLNo) > 0)
    .map((r) => normalizeInvDocLine(r))
    .sort((a, b) => (a.InvDocLNo || 0) - (b.InvDocLNo || 0))

  return { header, lines }
}

/**
 * Build API save model (PascalCase + camelCase dual for .NET binders).
 * @param {object} header
 * @param {import('../constants/inventoryStoreRegistry').InventoryStoreTypeConfig} config
 * @param {{ audit?: object, xmlVrDetl?: string }} [opts]
 */
export function toMdltSTI_IDM(header, config, opts = {}) {
  const { audit = {}, xmlVrDetl = '' } = opts
  const storeCodeRef = config.requiresFromToStores
    ? Number(header.StoreCodeRef) || 0
    : 0

  const model = {
    InvDocNo: Number(header.InvDocNo) || 0,
    InvDocNoF: header.InvDocNoF || config.defaultInvDocNoF,
    InvDocDate: header.InvDocDate,
    InvDocDateRef: header.InvDocDateRef || header.InvDocDate,
    StoreCode: Number(header.StoreCode) || 0,
    StoreCodeRef: storeCodeRef,
    FYCode: Number(header.FYCode) || 0,
    TTCode: config.ttCode,
    CurCode: Number(header.CurCode) || BASE_CURRENCY_CODE,
    ExRate: Number(header.ExRate) || 1,
    Remarks: header.Remarks || '',
    IsLocked: Boolean(header.IsLocked),
    IsPosted: Boolean(header.IsPosted),
    InvDocNoRef: Number(header.InvDocNoRef) || 0,
    InvDocNoFRef: header.InvDocNoFRef || '',
    VrDetl: xmlVrDetl,
    invDocNo: Number(header.InvDocNo) || 0,
    invDocNoF: header.InvDocNoF || config.defaultInvDocNoF,
    invDocDate: header.InvDocDate,
    invDocDateRef: header.InvDocDateRef || header.InvDocDate,
    storeCode: Number(header.StoreCode) || 0,
    storeCodeRef: storeCodeRef,
    fyCode: Number(header.FYCode) || 0,
    ttCode: config.ttCode,
    curCode: Number(header.CurCode) || BASE_CURRENCY_CODE,
    exRate: Number(header.ExRate) || 1,
    remarks: header.Remarks || '',
    isLocked: Boolean(header.IsLocked),
    isPosted: Boolean(header.IsPosted),
    invDocNoRef: Number(header.InvDocNoRef) || 0,
    invDocNoFRef: header.InvDocNoFRef || '',
    vrDetl: xmlVrDetl,
  }

  if (audit.uName) {
    model.UName = audit.uName
    model.uName = audit.uName
    model.UNameLM = audit.uName
    model.uNameLM = audit.uName
  }
  if (audit.machID) {
    model.MachID = audit.machID
    model.machID = audit.machID
    model.MachIDLM = audit.machID
    model.machIDLM = audit.machID
  }

  return model
}

/**
 * Build GRT header + lines from a locked STS document (store swap).
 * @param {object} stsHeader
 * @param {object[]} stsLines
 * @param {import('../constants/inventoryStoreRegistry').InventoryStoreTypeConfig} grtConfig
 * @param {{ fyCode?: number, financialYear?: object }} [ctx]
 */
export function buildGrtFromSts(stsHeader, stsLines, grtConfig, ctx = {}) {
  const header = {
    ...emptyInvDocHeader(grtConfig, ctx),
    StoreCode: Number(stsHeader.StoreCodeRef) || 0,
    StoreName: stsHeader.StoreNameRef || '',
    StoreCodeRef: Number(stsHeader.StoreCode) || 0,
    StoreNameRef: stsHeader.StoreName || '',
    CurCode: Number(stsHeader.CurCode) || BASE_CURRENCY_CODE,
    CurName: stsHeader.CurName || '',
    CurAbbr: stsHeader.CurAbbr || '',
    ExRate: Number(stsHeader.ExRate) || 1,
    InvDocNoRef: Number(stsHeader.InvDocNo) || 0,
    InvDocNoFRef: stsHeader.InvDocNoF || '',
    InvDocDateRef: stsHeader.InvDocDate || '',
    Remarks: stsHeader.Remarks || '',
  }

  const lines = (stsLines || [])
    .filter((l) => Number(l.IMCL4Code) > 0)
    .map((l, index) =>
      emptyInvDocLine({
        ...l,
        _id: newInvLineId(),
        InvDocNo: 0,
        InvDocLNo: index + 1,
        InvDocNoRef: Number(stsHeader.InvDocNo) || 0,
        InvDocNoFRef: stsHeader.InvDocNoF || '',
        InvDocDateRef: stsHeader.InvDocDate || '',
        InvDocLNoRef: Number(l.InvDocLNo) || index + 1,
      })
    )

  return { header, lines }
}

export function getInvDocRowStatusClass(row) {
  const locked = Boolean(row.IsLocked)
  const posted = Boolean(row.IsPosted)
  if (locked && posted) return 'data-table__row--ajv-complete'
  if (locked || posted) return 'data-table__row--ajv-locked-or-posted'
  return 'data-table__row--ajv-draft'
}

/**
 * Header validation — MdltSTI_IDValidator rules.
 * @param {object} formData
 * @param {import('../constants/inventoryStoreRegistry').InventoryStoreTypeConfig} config
 */
export function validateInvDocHeader(formData, config) {
  const errors = {}

  if (!formData.InvDocDate || String(formData.InvDocDate).startsWith('0001')) {
    errors.InvDocDate = 'Voucher date cannot be empty'
  }
  if (!Number(formData.StoreCode)) {
    errors.StoreCode = 'Store Name cannot be empty'
  }
  if (!Number(formData.CurCode)) {
    errors.CurCode = 'Currency Name cannot be empty'
  }
  const exRate = Number(formData.ExRate)
  if (!(exRate > 0 && exRate < 9999999)) {
    errors.ExRate = 'Exchange rate required'
  }
  if (config.requiresFromToStores) {
    if (!Number(formData.StoreCodeRef)) {
      errors.StoreCodeRef = 'Reference / To Store cannot be empty'
    } else if (Number(formData.StoreCode) === Number(formData.StoreCodeRef)) {
      errors.StoreCodeRef = 'From Store and To Store cannot be the same'
    }
  }

  return errors
}

/**
 * Detail validation — MdltSTI_IDDValidator rules.
 * @param {object[]} lines
 */
export function validateInvDocLines(lines) {
  const lineErrors = {}
  const active = (lines || []).filter((l) => Number(l.IMCL4Code) > 0)

  if (active.length === 0) {
    return { _form: 'At least one detail line is required' }
  }

  active.forEach((line, index) => {
    const rowErrors = {}
    if (!Number(line.IMCL4Code)) {
      rowErrors.IMCL4Code = 'Item is required'
    }
    const qty = Number(line.Qty)
    if (!(qty > 0 && qty <= 99999)) {
      rowErrors.Qty = 'Qty must be > 0 and ≤ 99999'
    }
    const discPer = Number(line.DiscPer) || 0
    if (discPer < 0 || discPer > 100) {
      rowErrors.DiscPer = 'Disc% must be 0–100'
    }
    const qtyCleared = Number(line.QtyCleared) || 0
    if (qtyCleared < 0 || qtyCleared > 99999) {
      rowErrors.QtyCleared = 'Qty Cleared must be ≥ 0 and ≤ 99999'
    }
    const rateInv = Number(line.RateInv) || 0
    if (rateInv < 0 || rateInv > 99999) {
      rowErrors.RateInv = 'Rate Inv must be ≥ 0 and ≤ 99999'
    }
    if (Object.keys(rowErrors).length) {
      lineErrors[`line_${line._id || index}`] = rowErrors
    }
  })

  return lineErrors
}
