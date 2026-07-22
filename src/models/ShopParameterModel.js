/**
 * Shop Parameter model — mirrors MdltST_Prms from bmSmartX.MODELS.MdlSetups.
 *
 * UI/form state uses PascalCase (PrmCode, PrmName, PrmType, …).
 * API requests use PascalCase (PrmCode, PrmName, …) per Mdl_tST_PrmsCriteria / MdltST_Prms.
 *
 * prmType is assigned automatically from the current route — never user-editable.
 */

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

/**
 * Default empty parameter — PrmCode 0 signals new record to SaveUpdatetST_PrmsAsync.
 * @param {string} [prmType] — injected from route config on create
 */
export function emptyShopParameter(prmType = '') {
  return {
    PrmCode: 0,
    PrmName: '',
    PrmType: prmType,
    IsActive: true,
    IsLocked: false,
    UName: '',
    MachID: '',
    ETime: '',
    UNameLM: '',
    MachIDLM: '',
    ETimeLM: '',
    UID: EMPTY_GUID,
  }
}

/**
 * Normalize API response (camelCase or PascalCase) to PascalCase form fields.
 */
export function normalizeShopParameter(parameter) {
  if (!parameter) return emptyShopParameter()

  return {
    PrmCode: parameter.PrmCode ?? parameter.prmCode ?? 0,
    PrmName: parameter.PrmName || parameter.prmName || '',
    PrmType: parameter.PrmType || parameter.prmType || '',
    IsActive: parameter.IsActive ?? parameter.isActive ?? true,
    IsLocked: parameter.IsLocked ?? parameter.isLocked ?? false,
    UName: parameter.UName || parameter.uName || '',
    MachID: parameter.MachID || parameter.machID || '',
    ETime: parameter.ETime ?? parameter.eTime ?? '',
    UNameLM: parameter.UNameLM || parameter.uNameLM || '',
    MachIDLM: parameter.MachIDLM || parameter.machIDLM || '',
    ETimeLM: parameter.ETimeLM ?? parameter.eTimeLM ?? '',
    UID: parameter.UID || parameter.uid || EMPTY_GUID,
  }
}

/**
 * Build pMdltST_Prmss body for SaveUpdatetST_PrmsAsync / DeletetST_PrmsAsync.
 * Property names are PascalCase to match MdltST_Prms / Mdl_tST_PrmsCriteria on the API.
 *
 * @param {object} formData — PascalCase form/grid state
 * @param {object} [audit] — optional audit overrides (UName, MachID, ETime, …)
 */
export function toMdltST_Prms(formData, audit = {}) {
  return {
    PrmCode: Number(formData.PrmCode ?? formData.prmCode) || 0,
    PrmName: (formData.PrmName ?? formData.prmName ?? '').trim(),
    PrmType: formData.PrmType ?? formData.prmType ?? '',
    IsActive: Boolean(formData.IsActive ?? formData.isActive ?? true),
    IsLocked: Boolean(formData.IsLocked ?? formData.isLocked ?? false),
    UName: audit.UName ?? audit.uName ?? formData.UName ?? formData.uName ?? '',
    MachID: audit.MachID ?? audit.machID ?? formData.MachID ?? formData.machID ?? '',
    ETime: audit.ETime ?? audit.eTime ?? formData.ETime ?? formData.eTime ?? null,
    UNameLM: audit.UNameLM ?? audit.uNameLM ?? formData.UNameLM ?? formData.uNameLM ?? '',
    MachIDLM: audit.MachIDLM ?? audit.machIDLM ?? formData.MachIDLM ?? formData.machIDLM ?? '',
    ETimeLM: audit.ETimeLM ?? audit.eTimeLM ?? formData.ETimeLM ?? formData.eTimeLM ?? null,
    UID: formData.UID ?? formData.uid ?? EMPTY_GUID,
  }
}
