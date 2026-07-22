/**
 * IMCL3 model — Item Classification Level 3 (tSC_IMCL3Controller).
 *
 * Parent-child: IMCL3 belongs to IMCL2 (cascading IMCL1 → IMCL2).
 * IMCL3Name is a direct string field; Group lookup stores GroupCode.
 */

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

export function emptyImcl3() {
  return {
    IMCL1Code: 0,
    IMCL1Name: '',
    IMCL1NameXX: '',
    IMCL2Code: 0,
    IMCL2Name: '',
    IMCL2NameXX: '',
    IMCL3Code: 0,
    IMCL3Name: '',
    GroupCode: 0,
    GroupName: '',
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

export function normalizeImcl3(row) {
  if (!row) return emptyImcl3()

  return {
    IMCL1Code: row.IMCL1Code ?? row.imcL1Code ?? 0,
    IMCL1Name: row.IMCL1Name || row.imcL1Name || '',
    IMCL1NameXX: row.IMCL1NameXX || row.imcL1NameXX || '',
    IMCL2Code: row.IMCL2Code ?? row.imcL2Code ?? 0,
    IMCL2Name: row.IMCL2Name || row.imcL2Name || '',
    IMCL2NameXX: row.IMCL2NameXX || row.imcL2NameXX || '',
    IMCL3Code: row.IMCL3Code ?? row.imcL3Code ?? 0,
    IMCL3Name: row.IMCL3Name || row.imcL3Name || '',
    GroupCode: row.GroupCode ?? row.groupCode ?? 0,
    GroupName: row.GroupName || row.groupName || '',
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

export function toMdl_tSTI_IMIMCL3s(formData, audit = {}) {
  return {
    imcL1Code: Number(formData.IMCL1Code ?? formData.imcL1Code) || 0,
    imcL2Code: Number(formData.IMCL2Code ?? formData.imcL2Code) || 0,
    imcL3Code: Number(formData.IMCL3Code ?? formData.imcL3Code ?? audit.imcL3Code) || 0,
    imcL3Name: (formData.IMCL3Name ?? formData.imcL3Name ?? '').trim(),
    groupCode: Number(formData.GroupCode ?? formData.groupCode) || 0,
    groupName: (formData.GroupName ?? formData.groupName ?? '').trim(),
    isActive: Boolean(formData.IsActive ?? formData.isActive ?? true),
    isLocked: Boolean(formData.IsLocked ?? formData.isLocked ?? false),
    uName: audit.uName ?? formData.UName ?? formData.uName ?? '',
    machID: audit.machID ?? formData.MachID ?? formData.machID ?? '',
    eTime: audit.eTime ?? formData.ETime ?? formData.eTime ?? null,
    uNameLM: audit.uNameLM ?? formData.UNameLM ?? formData.uNameLM ?? '',
    machIDLM: audit.machIDLM ?? formData.MachIDLM ?? formData.machIDLM ?? '',
    eTimeLM: audit.eTimeLM ?? formData.ETimeLM ?? formData.eTimeLM ?? null,
    uid: formData.UID ?? formData.uid ?? EMPTY_GUID,
  }
}
