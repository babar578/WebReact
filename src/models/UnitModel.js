/**
 * Unit model — mirrors Mdl_tSTI_IMUnits from bmSmartX inventory setups.
 *
 * UI/form state uses PascalCase (UnitCode, UnitName, …).
 * API requests use camelCase (unitCode, unitName, …) per tSC_UnitsController contract.
 */

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

/** Default empty unit — UnitCode 0 signals new record to SaveUpdateTSC_IMUnitAsync */
export function emptyUnit() {
  return {
    UnitCode: 0,
    UnitName: '',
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
export function normalizeUnit(unit) {
  if (!unit) return emptyUnit()

  return {
    UnitCode: unit.UnitCode ?? unit.unitCode ?? 0,
    UnitName: unit.UnitName || unit.unitName || '',
    IsActive: unit.IsActive ?? unit.isActive ?? true,
    IsLocked: unit.IsLocked ?? unit.isLocked ?? false,
    UName: unit.UName || unit.uName || '',
    MachID: unit.MachID || unit.machID || '',
    ETime: unit.ETime ?? unit.eTime ?? null,
    UNameLM: unit.UNameLM || unit.uNameLM || '',
    MachIDLM: unit.MachIDLM || unit.machIDLM || '',
    ETimeLM: unit.ETimeLM ?? unit.eTimeLM ?? null,
    UID: unit.UID || unit.uid || EMPTY_GUID,
  }
}

/**
 * Build pMdl_tSTI_IMUnits body for SaveUpdateTSC_IMUnitAsync / DeleteTSC_IMUnitAsync.
 * Property names must be camelCase to match the API contract.
 */
export function toMdl_tSTI_IMUnits(formData, audit = {}) {
  return {
    unitCode: Number(formData.UnitCode ?? formData.unitCode ?? audit.unitCode) || 0,
    unitName: (formData.UnitName ?? formData.unitName ?? '').trim(),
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
