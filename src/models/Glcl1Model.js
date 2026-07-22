const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

export const GLCL1_TYPES = ['ASSET', 'LIABILITY', 'CAPITAL', 'INCOME', 'EXPENSE']

export function emptyGlcl1() {
  return {
    GLCL1Code: 0,
    GLCL1Name: '',
    GLCL1Abbr: '',
    AbbrSuffix: '',
    GLCL1Type: 'ASSET',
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

export function normalizeGlcl1(row) {
  if (!row) return emptyGlcl1()

  const abbr = row.GLCL1Abbr || row.glcL1Abbr || ''

  return {
    GLCL1Code: row.GLCL1Code ?? row.glcL1Code ?? 0,
    GLCL1Name: row.GLCL1Name || row.glcL1Name || '',
    GLCL1Abbr: abbr,
    AbbrSuffix: abbr,
    GLCL1Type: row.GLCL1Type || row.glcL1Type || 'ASSET',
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

export function toApiPayload(formData) {
  return {
    GLCL1Code: Number(formData.GLCL1Code) || 0,
    GLCL1Name: formData.GLCL1Name?.trim() || '',
    GLCL1Abbr: formData.GLCL1Abbr?.trim() || '',
    GLCL1Type: formData.GLCL1Type || '',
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
