const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

export function emptyGlcl4ItemRate() {
  return {
    GLCL4ItemRateCode: 0,
    GLCL4Code: 0,
    GLCL4Name: '',
    IMCL4Code: 0,
    IMCL4Name: '',
    ItemRate: 0,
    IsActive: true,
    IsLocked: false,
    UName: '',
    MachID: '',
    ETime: null,
    UNameLM: '',
    MachIDLM: '',
    ETimeLM: null,
    UID: EMPTY_GUID,
  }
}

export function normalizeGlcl4ItemRate(row) {
  if (!row) return emptyGlcl4ItemRate()
  return {
    GLCL4ItemRateCode:
      row.GLCL4ItemRateCode ??
      row.glcL4ItemRateCode ??
      row.ItemRateCode ??
      row.itemRateCode ??
      0,
    GLCL4Code: row.GLCL4Code ?? row.glcL4Code ?? 0,
    GLCL4Name: row.GLCL4Name || row.glcL4Name || '',
    IMCL4Code: row.IMCL4Code ?? row.imcL4Code ?? 0,
    IMCL4Name: row.IMCL4Name || row.imcL4Name || '',
    ItemRate: row.ItemRate ?? row.itemRate ?? row.Rate ?? row.rate ?? 0,
    IsActive: row.IsActive ?? row.isActive ?? true,
    IsLocked: row.IsLocked ?? row.isLocked ?? false,
    UName: row.UName || row.uName || '',
    MachID: row.MachID || row.machID || '',
    ETime: row.ETime ?? row.eTime ?? null,
    UNameLM: row.UNameLM || row.uNameLM || '',
    MachIDLM: row.MachIDLM || row.machIDLM || '',
    ETimeLM: row.ETimeLM ?? row.eTimeLM ?? null,
    UID: row.UID || row.uid || EMPTY_GUID,
  }
}

export function toItemRateApiPayload(formData) {
  return {
    GLCL4ItemRateCode: Number(formData.GLCL4ItemRateCode) || 0,
    GLCL4Code: Number(formData.GLCL4Code) || 0,
    GLCL4Name: formData.GLCL4Name?.trim() || '',
    IMCL4Code: Number(formData.IMCL4Code) || 0,
    IMCL4Name: formData.IMCL4Name?.trim() || '',
    ItemRate: Number(formData.ItemRate) || 0,
    IsActive: Boolean(formData.IsActive),
    IsLocked: Boolean(formData.IsLocked),
    UName: formData.UName || '',
    MachID: formData.MachID || '',
    ETime: formData.ETime || null,
    UNameLM: formData.UNameLM || '',
    MachIDLM: formData.MachIDLM || '',
    ETimeLM: formData.ETimeLM || null,
    UID: formData.UID || EMPTY_GUID,
  }
}
