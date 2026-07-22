/**
 * Department model — mirrors MdltST_Depts from bmSmartX.MODELS.MdlSetups.
 *
 * Normalizes API responses (camelCase or PascalCase) for forms and grid display.
 */

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

/** Default empty department — deptCode 0 signals new record to SaveUpdatetST_DeptAsync */
export function emptyDepartment() {
  return {
    DeptCode: 0,
    DeptName: '',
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

/** Normalize API row to PascalCase form fields */
export function normalizeDepartment(dept) {
  if (!dept) return emptyDepartment()

  return {
    DeptCode: dept.DeptCode ?? dept.deptCode ?? 0,
    DeptName: dept.DeptName || dept.deptName || '',
    IsActive: dept.IsActive ?? dept.isActive ?? true,
    IsLocked: dept.IsLocked ?? dept.isLocked ?? false,
    UName: dept.UName || dept.uName || '',
    MachID: dept.MachID || dept.machID || '',
    ETime: dept.ETime ?? dept.eTime ?? null,
    UNameLM: dept.UNameLM || dept.uNameLM || '',
    MachIDLM: dept.MachIDLM || dept.machIDLM || '',
    ETimeLM: dept.ETimeLM ?? dept.eTimeLM ?? null,
    UID: dept.UID || dept.uid || EMPTY_GUID,
  }
}

/** Build API payload (pMdltST_Depts) from form state */
export function toApiPayload(formData) {
  return {
    DeptCode: Number(formData.DeptCode) || 0,
    DeptName: formData.DeptName?.trim() || '',
    IsActive: Boolean(formData.IsActive),
    IsLocked: Boolean(formData.IsLocked),
    UName: formData.UName || '',
    MachID: formData.MachID || '',
    UNameLM: formData.UNameLM || '',
    MachIDLM: formData.MachIDLM || '',
    UID: formData.UID || EMPTY_GUID,
  }
}
