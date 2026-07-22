/**
 * Account Ledger report row — Mdl_usp_rTG_Lgr from ComReportController.
 */

function pickField(raw, ...keys) {
  for (const key of keys) {
    if (raw[key] !== undefined && raw[key] !== null) return raw[key]
  }
  return undefined
}

/** @param {object} raw */
export function normalizeAccountLedgerRow(raw) {
  if (!raw || typeof raw !== 'object') return {}

  return {
    TrnNo: pickField(raw, 'TrnNo', 'trnNo') ?? 0,
    TrnDate: pickField(raw, 'TrnDate', 'trnDate') ?? '',
    Remarks: pickField(raw, 'Remarks', 'remarks') || '',
    VrNo: pickField(raw, 'VrNo', 'vrNo') ?? 0,
    VrNoF: pickField(raw, 'VrNoF', 'vrNoF') || '',
    VrDate: pickField(raw, 'VrDate', 'vrDate') ?? '',
    DueDate: pickField(raw, 'DueDate', 'dueDate') ?? '',
    FYCode: pickField(raw, 'FYCode', 'fyCode') ?? 0,
    FYName: pickField(raw, 'FYName', 'fyName') || '',
    TTCode: pickField(raw, 'TTCode', 'ttCode') || '',
    TTName: pickField(raw, 'TTName', 'ttName') || '',
    CurCode: pickField(raw, 'CurCode', 'curCode') ?? 0,
    CurName: pickField(raw, 'CurName', 'curName') || '',
    CurAbbr: pickField(raw, 'CurAbbr', 'curAbbr') || '',
    ExRate: pickField(raw, 'ExRate', 'exRate') ?? 0,
    DocNo: pickField(raw, 'DocNo', 'docNo') || '',
    DocDate: pickField(raw, 'DocDate', 'docDate') ?? '',
    VrLNo: pickField(raw, 'VrLNo', 'vrLNo') ?? 0,
    GLCL4Code: pickField(raw, 'GLCL4Code', 'glcL4Code', 'glcl4Code') ?? 0,
    GLCL4Name: pickField(raw, 'GLCL4Name', 'glcL4Name', 'glcl4Name') || '',
    GLCL4Abbr: pickField(raw, 'GLCL4Abbr', 'glcL4Abbr', 'glcl4Abbr') || '',
    GLCL3Code: pickField(raw, 'GLCL3Code', 'glcL3Code', 'glcl3Code') ?? 0,
    GLCL3Name: pickField(raw, 'GLCL3Name', 'glcL3Name', 'glcl3Name') || '',
    GLCL1Name: pickField(raw, 'GLCL1Name', 'glcL1Name', 'glcl1Name') || '',
    GLCL1Type: pickField(raw, 'GLCL1Type', 'glcL1Type', 'glcl1Type') || '',
    GLCL2Name: pickField(raw, 'GLCL2Name', 'glcL2Name', 'glcl2Name') || '',
    CurAbbrDflt: pickField(raw, 'CurAbbrDflt', 'curAbbrDflt') || '',
    CurCodeDflt: pickField(raw, 'CurCodeDflt', 'curCodeDflt') ?? 0,
    AmtCLBase_RT: pickField(raw, 'AmtCLBase_RT', 'AmtCLBaseRT', 'amtCLBase_RT', 'amtClBaseRt') ?? 0,
    ChqDate: pickField(raw, 'ChqDate', 'chqDate') ?? '',
    InvDate: pickField(raw, 'InvDate', 'invDate') ?? '',
    CompCode: pickField(raw, 'CompCode', 'compCode') ?? 0,
    CompName: pickField(raw, 'CompName', 'compName') || '',
    CompAbbr: pickField(raw, 'CompAbbr', 'compAbbr') || '',
    CCCode: pickField(raw, 'CCCode', 'ccCode') ?? 0,
    CCName: pickField(raw, 'CCName', 'ccName') || '',
    CCAbbr: pickField(raw, 'CCAbbr', 'ccAbbr') || '',
    PCCode: pickField(raw, 'PCCode', 'pcCode') ?? 0,
    PCName: pickField(raw, 'PCName', 'pcName') || '',
    PCAbbr: pickField(raw, 'PCAbbr', 'pcAbbr') || '',
    PrjCode: pickField(raw, 'PrjCode', 'prjCode') ?? 0,
    PrjName: pickField(raw, 'PrjName', 'prjName') || '',
    PrjAbbr: pickField(raw, 'PrjAbbr', 'prjAbbr') || '',
    WOCode: pickField(raw, 'WOCode', 'woCode') ?? 0,
    WOName: pickField(raw, 'WOName', 'woName') || '',
    WOAbbr: pickField(raw, 'WOAbbr', 'woAbbr') || '',
    EmpNo: pickField(raw, 'EmpNo', 'empNo') || '',
    ETime: pickField(raw, 'ETime', 'Etime', 'etime') ?? '',
    UName: pickField(raw, 'UName', 'uName') || '',
    VrNoFa: pickField(raw, 'VrNoFa', 'vrNoFa') || '',
    VrNoFb: pickField(raw, 'VrNoFb', 'vrNoFb') || '',
    Narration: pickField(raw, 'Narration', 'narration') || '',
    AmtOP_DR: pickField(raw, 'AmtOP_DR', 'amtOP_DR', 'amtOpDr') ?? 0,
    AmtOP_CR: pickField(raw, 'AmtOP_CR', 'amtOP_CR', 'amtOpCr') ?? 0,
    AmtOP: pickField(raw, 'AmtOP', 'amtOP', 'amtOp') ?? 0,
    AmtDR: pickField(raw, 'AmtDR', 'amtDR', 'amtDr') ?? 0,
    AmtCR: pickField(raw, 'AmtCR', 'amtCR', 'amtCr') ?? 0,
    AmtBL: pickField(raw, 'AmtBL', 'amtBL', 'amtBl') ?? 0,
    AmtCL_DR: pickField(raw, 'AmtCL_DR', 'amtCL_DR', 'amtClDr') ?? 0,
    AmtCL_CR: pickField(raw, 'AmtCL_CR', 'amtCL_CR', 'amtClCr') ?? 0,
    AmtCL: pickField(raw, 'AmtCL', 'amtCL', 'amtCl') ?? 0,
    AmtOPBase: pickField(raw, 'AmtOPBase', 'amtOPBase', 'amtOpBase') ?? 0,
    AmtDRBase: pickField(raw, 'AmtDRBase', 'amtDRBase', 'amtDrBase') ?? 0,
    AmtCRBase: pickField(raw, 'AmtCRBase', 'amtCRBase', 'amtCrBase') ?? 0,
    AmtBLBase: pickField(raw, 'AmtBLBase', 'amtBLBase', 'amtBlBase') ?? 0,
    AmtCLBase: pickField(raw, 'AmtCLBase', 'amtCLBase', 'amtClBase') ?? 0,
    DeptCode: pickField(raw, 'DeptCode', 'deptCode') ?? 0,
    DeptName: pickField(raw, 'DeptName', 'deptName') || '',
    ShopCode: pickField(raw, 'ShopCode', 'shopCode') ?? 0,
    ShopName: pickField(raw, 'ShopName', 'shopName') || '',
    EmpCode: pickField(raw, 'EmpCode', 'empCode') ?? 0,
    EmpName: pickField(raw, 'EmpName', 'empName') || '',
    ChqNo: pickField(raw, 'ChqNo', 'chqNo') || '',
    InvNo: pickField(raw, 'InvNo', 'invNo') || '',
    IsOP: pickField(raw, 'IsOP', 'isOP', 'isOp') || '',
    KeyFld: pickField(raw, 'KeyFld', 'keyFld') || '',
  }
}
