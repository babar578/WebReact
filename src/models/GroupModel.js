/**
 * Group model — mirrors Mdl_tSTI_IMGroups from bmSmartX inventory setups.
 *
 * UI/form state uses PascalCase for core fields (GroupCode, GroupName, …).
 * GL mapping fields keep API prefix casing (p_GLCL4CodePCH, s_GLCL4CodeSLE, …).
 * Save payloads use camelCase per tSC_GroupController contract.
 */

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

/** GL account mapping field pairs — code + display name */
export const GL_ACCOUNT_FIELD_PAIRS = [
  { code: 'P_GLCL4CodePCH', name: 'P_GLCL4NamePCH', label: 'Purchase Account' },
  { code: 'P_GLCL4CodePRT', name: 'P_GLCL4NamePRT', label: 'Purchase Return Account' },
  { code: 'P_GLCL4CodeChg', name: 'P_GLCL4NameChg', label: 'Purchase Charges Account' },
  { code: 'P_GLCL4CodeDisc', name: 'P_GLCL4NameDisc', label: 'Purchase Discount Account' },
  { code: 'P_GLCL4CodeTax', name: 'P_GLCL4NameTax', label: 'Purchase Tax Account' },
  { code: 'S_GLCL4CodeSLE', name: 'S_GLCL4NameSLE', label: 'Sales Account' },
  { code: 'S_GLCL4CodeSRT', name: 'S_GLCL4NameSRT', label: 'Sales Return Account' },
  { code: 'S_GLCL4CodeChg', name: 'S_GLCL4NameChg', label: 'Sales Charges Account' },
  { code: 'S_GLCL4CodeDisc', name: 'S_GLCL4NameDisc', label: 'Sales Discount Account' },
  { code: 'S_GLCL4CodeTax', name: 'S_GLCL4NameTax', label: 'Sales Tax Account' },
  { code: 'I_GLCL4CodeInv', name: 'I_GLCL4NameInv', label: 'Inventory Account' },
  { code: 'I_GLCL4CodeCOGS', name: 'I_GLCL4NameCOGS', label: 'Cost of Goods Sold (COGS) Account' },
]

const GL_CODE_KEYS = GL_ACCOUNT_FIELD_PAIRS.map((f) => f.code)
const GL_NAME_KEYS = GL_ACCOUNT_FIELD_PAIRS.map((f) => f.name)

function glDefaults() {
  const fields = {}
  GL_CODE_KEYS.forEach((k) => {
    fields[k] = 0
  })
  GL_NAME_KEYS.forEach((k) => {
    fields[k] = ''
  })
  return fields
}

/** Default empty group — GroupCode 0 signals new record to SaveUpdatetSC_IMGroupAsync */
export function emptyGroup() {
  return {
    GroupCode: 0,
    GroupName: '',
    IsActive: true,
    IsLocked: false,
    ...glDefaults(),
    UName: '',
    MachID: '',
    ETime: null,
    UNameLM: '',
    MachIDLM: '',
    ETimeLM: null,
    UID: EMPTY_GUID,
  }
}

function pickField(row, pascalKey, camelKey, fallback) {
  if (row[pascalKey] != null) return row[pascalKey]
  if (row[camelKey] != null) return row[camelKey]
  return fallback
}

/** Normalize API response (camelCase or PascalCase) to form fields */
export function normalizeGroup(group) {
  if (!group) return emptyGroup()

  const normalized = {
    GroupCode: pickField(group, 'GroupCode', 'groupCode', 0),
    GroupName: pickField(group, 'GroupName', 'groupName', '') || '',
    IsActive: group.IsActive ?? group.isActive ?? true,
    IsLocked: group.IsLocked ?? group.isLocked ?? false,
    UName: group.UName || group.uName || '',
    MachID: group.MachID || group.machID || '',
    ETime: group.ETime ?? group.eTime ?? null,
    UNameLM: group.UNameLM || group.uNameLM || '',
    MachIDLM: group.MachIDLM || group.machIDLM || '',
    ETimeLM: group.ETimeLM ?? group.eTimeLM ?? null,
    UID: group.UID || group.uid || EMPTY_GUID,
  }

  GL_ACCOUNT_FIELD_PAIRS.forEach(({ code, name }) => {
    const codeCamel = code.charAt(0).toLowerCase() + code.slice(1)
    const nameCamel = name.charAt(0).toLowerCase() + name.slice(1)
    normalized[code] = Number(pickField(group, code, codeCamel, 0)) || 0
    normalized[name] = pickField(group, name, nameCamel, '') || ''
  })

  return normalized
}

/**
 * Build pMdl_tSTI_IMGroups body for SaveUpdatetSC_IMGroupAsync / DeletettSC_IMGroupAsync.
 * Property names must be camelCase to match the API contract.
 */
export function toMdl_tSTI_IMGroups(formData, audit = {}) {
  const model = {
    groupCode: Number(formData.GroupCode ?? formData.groupCode ?? audit.groupCode) || 0,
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

  GL_ACCOUNT_FIELD_PAIRS.forEach(({ code, name }) => {
    const codeCamel = code.charAt(0).toLowerCase() + code.slice(1)
    const nameCamel = name.charAt(0).toLowerCase() + name.slice(1)
    model[codeCamel] = Number(formData[code] ?? formData[codeCamel]) || 0
    model[nameCamel] = formData[name] ?? formData[nameCamel] ?? ''
  })

  return model
}
