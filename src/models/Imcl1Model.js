/**
 * IMCL1 model — Item Classification Level 1 (tSC_IMCL1Controller).
 *
 * API shape: { imcL1Code, imcL1Name, isActive, isLocked, uName, machID, eTime, … }
 * UI uses PascalCase; requests use camelCase per controller contract.
 */

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

/** Default empty record — IMCL1Code 0 signals new record to SaveUpdatetSC_IMCL1Async */
export function emptyImcl1() {
  return {
    IMCL1Code: 0,
    IMCL1Name: '',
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

/** Normalize API response (camelCase or PascalCase) to PascalCase form fields */
export function normalizeImcl1(row) {
  if (!row) return emptyImcl1()

  return {
    IMCL1Code: row.IMCL1Code ?? row.imcL1Code ?? row.ImcL1Code ?? 0,
    IMCL1Name: row.IMCL1Name || row.imcL1Name || row.ImcL1Name || '',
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

/** Build pMdl_tSTI_IMIMCL1s body for SaveUpdatetSC_IMCL1Async / DeletetSC_IMCL1Async */
export function toMdl_tSTI_IMIMCL1s(formData, audit = {}) {
  return {
    imcL1Code: Number(formData.IMCL1Code ?? formData.imcL1Code ?? audit.imcL1Code) || 0,
    imcL1Name: (formData.IMCL1Name ?? formData.imcL1Name ?? '').trim(),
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

/** @deprecated Use toMdl_tSTI_IMIMCL1s */
export const toMdltSC_IMCL1 = toMdl_tSTI_IMIMCL1s
