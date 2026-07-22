const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

export function emptyGlcl2() {
  return {
    GLCL1Code: 0,
    GLCL1Name: '',
    GLCL1Type: '',
    GLCL1NameXX: '',
    GLCL1Abbr: '',
    GLCL2Code: 0,
    GLCL2Name: '',
    GLCL2Abbr: '',
    AbbrSuffix: '',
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

export function normalizeGlcl2(row) {
  if (!row) return emptyGlcl2()

  const abbr = row.GLCL2Abbr || row.glcL2Abbr || ''
  const parentAbbr = abbr.includes('-') ? abbr.split('-')[0] : ''

  return {
    GLCL1Code: row.GLCL1Code ?? row.glcL1Code ?? 0,
    GLCL1Name: row.GLCL1Name || row.glcL1Name || '',
    GLCL1Type: row.GLCL1Type || row.glcL1Type || '',
    GLCL1NameXX: row.GLCL1NameXX || row.glcL1NameXX || '',
    GLCL1Abbr: parentAbbr,
    GLCL2Code: row.GLCL2Code ?? row.glcL2Code ?? 0,
    GLCL2Name: row.GLCL2Name || row.glcL2Name || '',
    GLCL2Abbr: abbr,
    AbbrSuffix: abbr.includes('-') ? abbr.split('-').pop() : '',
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
    GLCL1Type: formData.GLCL1Type || '',
    GLCL1NameXX: formData.GLCL1NameXX?.trim() || '',
    GLCL2Code: Number(formData.GLCL2Code) || 0,
    GLCL2Name: formData.GLCL2Name?.trim() || '',
    GLCL2Abbr: formData.GLCL2Abbr?.trim() || '',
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
