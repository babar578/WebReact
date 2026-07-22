/**
 * Trial Balance report row — Mdl_usp_rTG_Trl from ComReportController.
 */

function pickField(raw, ...keys) {
  for (const key of keys) {
    if (raw[key] !== undefined && raw[key] !== null) return raw[key]
  }
  return undefined
}

/** @param {object} raw */
export function normalizeTrialBalanceRow(raw) {
  if (!raw || typeof raw !== 'object') return {}

  return {
    FYName: pickField(raw, 'FYName', 'fyName') || '',
    GLCL1Type: pickField(raw, 'GLCL1Type', 'glcL1Type', 'glcl1Type') || '',
    GLCL1Name: pickField(raw, 'GLCL1Name', 'glcL1Name', 'glcl1Name') || '',
    GLCL2Name: pickField(raw, 'GLCL2Name', 'glcL2Name', 'glcl2Name') || '',
    GLCL3Name: pickField(raw, 'GLCL3Name', 'glcL3Name', 'glcl3Name') || '',
    GLCL3Type: pickField(raw, 'GLCL3Type', 'glcL3Type', 'glcl3Type') || '',
    GLCL4Abbr: pickField(raw, 'GLCL4Abbr', 'glcL4Abbr', 'glcl4Abbr') || '',
    GLCL4Name: pickField(raw, 'GLCL4Name', 'glcL4Name', 'glcl4Name') || '',
    GLCL4Code: pickField(raw, 'GLCL4Code', 'glcL4Code', 'glcl4Code') ?? 0,
    AmtOPBase: pickField(raw, 'AmtOPBase', 'amtOPBase', 'amtOpBase') ?? 0,
    AmtDRBase: pickField(raw, 'AmtDRBase', 'amtDRBase', 'amtDrBase') ?? 0,
    AmtCRBase: pickField(raw, 'AmtCRBase', 'amtCRBase', 'amtCrBase') ?? 0,
    AmtCLBase: pickField(raw, 'AmtCLBase', 'amtCLBase', 'amtClBase') ?? 0,
  }
}
