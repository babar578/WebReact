const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

export const GLCL3_TYPES = ['BANK', 'CASH', 'CUSTOMER', 'GENERAL', 'VENDOR']

export function emptyGlcl3() {
  return {
    GLCL1Type: '',
    GLCL1NameXX: '',
    GLCL1Code: 0,
    GLCL2NameXX: '',
    GLCL2Code: 0,
    GLCL2Name: '',
    GLCL2Abbr: '',
    GLCL3Code: 0,
    GLCL3Name: '',
    GLCL3Abbr: '',
    AbbrSuffix: '',
    GLCL3Type: 'GENERAL',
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

export function normalizeGlcl3(row) {
  if (!row) return emptyGlcl3()

  const abbr = row.GLCL3Abbr || row.glcL3Abbr || ''
  const parentAbbr = abbr.includes('-') ? abbr.split('-').slice(0, -1).join('-') : ''

  return {
    GLCL1Type: row.GLCL1Type || row.glcL1Type || '',
    GLCL1NameXX: row.GLCL1NameXX || row.glcL1NameXX || '',
    GLCL1Code: row.GLCL1Code ?? row.glcL1Code ?? 0,
    GLCL2NameXX: row.GLCL2NameXX || row.glcL2NameXX || '',
    GLCL2Code: row.GLCL2Code ?? row.glcL2Code ?? 0,
    GLCL2Name: row.GLCL2Name || row.glcL2Name || '',
    GLCL2Abbr: parentAbbr,
    GLCL3Code: row.GLCL3Code ?? row.glcL3Code ?? 0,
    GLCL3Name: row.GLCL3Name || row.glcL3Name || '',
    GLCL3Abbr: abbr,
    AbbrSuffix: abbr.includes('-') ? abbr.split('-').pop() : '',
    GLCL3Type: row.GLCL3Type || row.glcL3Type || 'GENERAL',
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
    GLCL1Type: formData.GLCL1Type || '',
    GLCL1NameXX: formData.GLCL1NameXX?.trim() || '',
    GLCL2NameXX: formData.GLCL2NameXX?.trim() || '',
    GLCL2Code: Number(formData.GLCL2Code) || 0,
    GLCL2Name: formData.GLCL2Name?.trim() || '',
    GLCL3Code: Number(formData.GLCL3Code) || 0,
    GLCL3Name: formData.GLCL3Name?.trim() || '',
    GLCL3Abbr: formData.GLCL3Abbr?.trim() || '',
    GLCL3Type: formData.GLCL3Type || '',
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
