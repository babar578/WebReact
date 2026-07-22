/**
 * IMCL2 model — Item Classification Level 2 (tSC_IMCL2Controller).
 *
 * Parent-child: IMCL2 belongs to IMCL1 (imcL1Code).
 * IMCL2Name is a direct string field (same pattern as IMCL1).
 */

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

export function emptyImcl2() {
  return {
    IMCL1Code: 0,
    IMCL1Name: '',
    IMCL1NameXX: '',
    IMCL2Code: 0,
    IMCL2Name: '',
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

export function normalizeImcl2(row) {
  if (!row) return emptyImcl2()

  return {
    IMCL1Code: row.IMCL1Code ?? row.imcL1Code ?? 0,
    IMCL1Name: row.IMCL1Name || row.imcL1Name || '',
    IMCL1NameXX: row.IMCL1NameXX || row.imcL1NameXX || '',
    IMCL2Code: row.IMCL2Code ?? row.imcL2Code ?? 0,
    IMCL2Name: row.IMCL2Name || row.imcL2Name || '',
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

export function toMdl_tSTI_IMIMCL2s(formData, audit = {}) {
  return {
    imcL1Code: Number(formData.IMCL1Code ?? formData.imcL1Code) || 0,
    imcL2Code: Number(formData.IMCL2Code ?? formData.imcL2Code ?? audit.imcL2Code) || 0,
    imcL2Name: (formData.IMCL2Name ?? formData.imcL2Name ?? '').trim(),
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
