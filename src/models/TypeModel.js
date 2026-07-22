/**
 * Type model — mirrors Mdl_tSTI_IMTypes from bmSmartX inventory setups.
 *
 * UI/form state uses PascalCase (TypeCode, TypeName, …).
 * API requests use camelCase (typeCode, typeName, …) per tSC_TypesController contract.
 */

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

/** Default empty type — TypeCode 0 signals new record to SaveUpdatetSC_IMTypeAsync */
export function emptyType() {
  return {
    TypeCode: 0,
    TypeName: '',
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
export function normalizeType(type) {
  if (!type) return emptyType()

  return {
    TypeCode: type.TypeCode ?? type.typeCode ?? 0,
    TypeName: type.TypeName || type.typeName || '',
    IsActive: type.IsActive ?? type.isActive ?? true,
    IsLocked: type.IsLocked ?? type.isLocked ?? false,
    UName: type.UName || type.uName || '',
    MachID: type.MachID || type.machID || '',
    ETime: type.ETime ?? type.eTime ?? null,
    UNameLM: type.UNameLM || type.uNameLM || '',
    MachIDLM: type.MachIDLM || type.machIDLM || '',
    ETimeLM: type.ETimeLM ?? type.eTimeLM ?? null,
    UID: type.UID || type.uid || EMPTY_GUID,
  }
}

/**
 * Build pMdl_tSTI_IMTypes body for SaveUpdatetSC_IMTypeAsync / DeletetSC_IMTypeAsync.
 * Property names must be camelCase to match the API contract.
 */
export function toMdl_tSTI_IMTypes(formData, audit = {}) {
  return {
    typeCode: Number(formData.TypeCode ?? formData.typeCode ?? audit.typeCode) || 0,
    typeName: (formData.TypeName ?? formData.typeName ?? '').trim(),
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
