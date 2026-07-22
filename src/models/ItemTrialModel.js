function pickField(raw, ...keys) {
  for (const key of keys) {
    if (raw[key] !== undefined && raw[key] !== null) return raw[key]
  }
  return undefined
}

export function normalizeItemTrialRow(raw) {
  if (!raw) return {}
  return {
    FYName: pickField(raw, 'FYName', 'fyName') || '',
    IMCL1Code: pickField(raw, 'IMCL1Code', 'imcL1Code', 'imcl1Code') ?? 0,
    IMCL1Name: pickField(raw, 'IMCL1Name', 'imcL1Name', 'imcl1Name') || '',
    IMCL2Code: pickField(raw, 'IMCL2Code', 'imcL2Code', 'imcl2Code') ?? 0,
    IMCL2Name: pickField(raw, 'IMCL2Name', 'imcL2Name', 'imcl2Name') || '',
    IMCL3Code: pickField(raw, 'IMCL3Code', 'imcL3Code', 'imcl3Code') ?? 0,
    IMCL3Name: pickField(raw, 'IMCL3Name', 'imcL3Name', 'imcl3Name') || '',
    IMCL4Code: pickField(raw, 'IMCL4Code', 'imcL4Code', 'imcl4Code') ?? 0,
    IMCL4CodeU: String(pickField(raw, 'IMCL4CodeU', 'imcL4CodeU', 'imcl4CodeU') || ''),
    IMCL4Name: pickField(raw, 'IMCL4Name', 'imcL4Name', 'imcl4Name') || '',
    IMCL4Desc: pickField(raw, 'IMCL4Desc', 'imcL4Desc', 'imcl4Desc') || '',
    GroupName: pickField(raw, 'GroupName', 'groupName') || '',
    UnitName: pickField(raw, 'UnitName', 'unitName') || '',
    GradeName: pickField(raw, 'GradeName', 'gradeName') || '',
    BatchNo: pickField(raw, 'BatchNo', 'batchNo') || '',
    LotNo: pickField(raw, 'LotNo', 'lotNo') || '',
    SrNo: pickField(raw, 'SrNo', 'srNo') || '',
    IsWaste: Boolean(pickField(raw, 'IsWaste', 'isWaste')),
    QtyOP: pickField(raw, 'QtyOP', 'qtyOP') ?? 0,
    QtyR: pickField(raw, 'QtyR', 'qtyR') ?? 0,
    QtyI: pickField(raw, 'QtyI', 'qtyI') ?? 0,
    QtyCL: pickField(raw, 'QtyCL', 'qtyCL') ?? 0,
    AmtOP: pickField(raw, 'AmtOP', 'amtOP') ?? 0,
    AmtR: pickField(raw, 'AmtR', 'amtR') ?? 0,
    AmtI: pickField(raw, 'AmtI', 'amtI') ?? 0,
    AmtCL: pickField(raw, 'AmtCL', 'amtCL') ?? 0,
    AmtRBase: pickField(raw, 'AmtRBase', 'amtRBase') ?? 0,
    AmtIBase: pickField(raw, 'AmtIBase', 'amtIBase') ?? 0,
    AmtCLBase: pickField(raw, 'AmtCLBase', 'amtCLBase') ?? 0,
    StoreName: pickField(raw, 'StoreName', 'storeName') || '',
  }
}
