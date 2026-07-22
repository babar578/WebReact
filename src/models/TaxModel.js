/**
 * Tax model — mirrors MdItSTI_Taxes from bmSmartX setups.
 *
 * UI/form state uses PascalCase (TaxCode, TaxName, GLCL4Code, …).
 * API requests use camelCase (taxCode, taxName, glcL4Code, …) per tSTI_TaxesController.
 */

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

/** GL account field pairs for Tax module — code + display name */
export const TAX_GL_FIELD_PAIRS = [
  { code: 'GLCL4Code', name: 'GLCL4Name', label: 'General GL Account' },
  { code: 'GLCL4CodePCH', name: 'GLCL4NamePCH', label: 'Purchase GL Account' },
  { code: 'GLCL4CodeSLE', name: 'GLCL4NameSLE', label: 'Sales GL Account' },
]

/** Default empty tax — TaxCode 0 signals new record to SaveUpdatetSTI_TaxesAsync */
export function emptyTax() {
  const glFields = {}
  TAX_GL_FIELD_PAIRS.forEach(({ code, name }) => {
    glFields[code] = 0
    glFields[name] = ''
  })

  return {
    TaxCode: 0,
    TaxName: '',
    ...glFields,
    TaxPer: '',
    TaxType: '',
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

function pickField(row, ...keys) {
  for (const key of keys) {
    if (row[key] != null && row[key] !== '') return row[key]
  }
  return undefined
}

/** Normalize API response (camelCase or PascalCase) to PascalCase form fields */
export function normalizeTax(tax) {
  if (!tax) return emptyTax()

  const normalized = {
    TaxCode: tax.TaxCode ?? tax.taxCode ?? 0,
    TaxName: tax.TaxName || tax.taxName || '',
    TaxPer: tax.TaxPer ?? tax.taxPer ?? '',
    TaxType: tax.TaxType || tax.taxType || '',
    IsActive: tax.IsActive ?? tax.isActive ?? true,
    IsLocked: tax.IsLocked ?? tax.isLocked ?? false,
    UName: tax.UName || tax.uName || '',
    MachID: tax.MachID || tax.machID || '',
    ETime: tax.ETime ?? tax.eTime ?? null,
    UNameLM: tax.UNameLM || tax.uNameLM || '',
    MachIDLM: tax.MachIDLM || tax.machIDLM || '',
    ETimeLM: tax.ETimeLM ?? tax.eTimeLM ?? null,
    UID: tax.UID || tax.uid || EMPTY_GUID,
  }

  TAX_GL_FIELD_PAIRS.forEach(({ code, name }) => {
    const codeCamel = code.charAt(0).toLowerCase() + code.slice(1)
    const nameCamel = name.charAt(0).toLowerCase() + name.slice(1)
    normalized[code] = Number(pickField(tax, code, codeCamel) ?? 0) || 0
    normalized[name] = pickField(tax, name, nameCamel) || ''
  })

  return normalized
}

/**
 * Build pMdltSTI_Taxes body for SaveUpdatetSTI_TaxesAsync.
 * Property names must be camelCase to match the API contract.
 */
export function toMdltSTI_Taxes(formData, audit = {}) {
  const model = {
    taxCode: Number(formData.TaxCode ?? formData.taxCode ?? audit.taxCode) || 0,
    taxName: (formData.TaxName ?? formData.taxName ?? '').trim(),
    taxPer: Number(formData.TaxPer ?? formData.taxPer) || 0,
    taxType: (formData.TaxType ?? formData.taxType ?? '').trim(),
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

  TAX_GL_FIELD_PAIRS.forEach(({ code, name }) => {
    const codeCamel = code.charAt(0).toLowerCase() + code.slice(1)
    const nameCamel = name.charAt(0).toLowerCase() + name.slice(1)
    model[codeCamel] = Number(formData[code] ?? formData[codeCamel]) || 0
    model[nameCamel] = formData[name] ?? formData[nameCamel] ?? ''
  })

  return model
}

/** @deprecated Use toMdltSTI_Taxes */
export const toMdItSTI_Taxes = toMdltSTI_Taxes
