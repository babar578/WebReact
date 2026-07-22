/**
 * Employee model — mirrors MdltST_Emps from bmSmartX.MODELS.MdlSetups.
 *
 * Normalizes API responses (camelCase or PascalCase) into a consistent shape
 * for forms, grid display, and SaveUpdatetST_EmpAsync payloads.
 */

import { toDateInputValue } from './CurrencyModel'

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

const VALID_GENDERS = new Set(['M', 'F', 'X'])

/** Normalize gender to M, F, or X */
export function normalizeGender(value) {
  const g = String(value ?? '').trim().toUpperCase()
  return VALID_GENDERS.has(g) ? g : ''
}

/** Default empty employee — empCode 0 signals new record to SaveUpdatetST_EmpAsync */
export function emptyEmployee() {
  return {
    EmpCode: 0,
    EmpNo: '',
    EmpName: '',
    Gender: '',
    Title: '',
    Designation: '',
    CNICNo: '',
    MobileNo: '',
    Email: '',
    DeptCode: 0,
    DeptName: '',
    IsActive: true,
    IsLocked: false,
    EmpAddress: '',
    Salary: '',
    JoiningDate: new Date().toISOString().slice(0, 10),
    EmpSecChk: '',
    UName: '',
    MachID: '',
    ETime: null,
    UNameLM: '',
    MachIDLM: '',
    ETimeLM: null,
    UID: EMPTY_GUID,
  }
}

/** Normalize a single API employee row to PascalCase form fields */
export function normalizeEmployee(emp) {
  if (!emp) return emptyEmployee()

  const joiningDate = emp.JoiningDate ?? emp.joiningDate

  return {
    EmpCode: emp.EmpCode ?? emp.empCode ?? 0,
    EmpNo: emp.EmpNo || emp.empNo || '',
    EmpName: emp.EmpName || emp.empName || '',
    Gender: normalizeGender(emp.Gender || emp.gender || ''),
    Title: emp.Title || emp.title || '',
    Designation: emp.Designation || emp.designation || '',
    CNICNo: emp.CNICNo || emp.cnicNo || '',
    MobileNo: emp.MobileNo || emp.mobileNo || '',
    Email: emp.Email || emp.email || '',
    DeptCode: emp.DeptCode ?? emp.deptCode ?? 0,
    DeptName: emp.DeptName || emp.deptName || '',
    IsActive: emp.IsActive ?? emp.isActive ?? true,
    IsLocked: emp.IsLocked ?? emp.isLocked ?? false,
    EmpAddress: emp.EmpAddress || emp.empAddress || '',
    Salary: emp.Salary ?? emp.salary ?? '',
    JoiningDate: toDateInputValue(joiningDate),
    EmpSecChk: emp.EmpSecChk || emp.empSecChk || '',
    UName: emp.UName || emp.uName || '',
    MachID: emp.MachID || emp.machID || '',
    ETime: emp.ETime ?? emp.eTime ?? null,
    UNameLM: emp.UNameLM || emp.uNameLM || '',
    MachIDLM: emp.MachIDLM || emp.machIDLM || '',
    ETimeLM: emp.ETimeLM ?? emp.eTimeLM ?? null,
    UID: emp.UID || emp.uid || EMPTY_GUID,
  }
}

/** Build API payload (pMdltST_Emps) from form state — audit fields injected by service */
export function toApiPayload(formData) {
  const dateValue = formData.JoiningDate
  const joiningDate =
    dateValue && !String(dateValue).includes('T')
      ? `${String(dateValue).slice(0, 10)}T00:00:00`
      : dateValue

  return {
    EmpCode: Number(formData.EmpCode) || 0,
    EmpNo: formData.EmpNo?.trim() || '',
    EmpName: formData.EmpName?.trim() || '',
    Gender: normalizeGender(formData.Gender),
    Title: formData.Title?.trim() || '',
    Designation: formData.Designation?.trim() || '',
    CNICNo: formData.CNICNo?.trim() || '',
    MobileNo: formData.MobileNo?.trim() || '',
    Email: formData.Email?.trim() || '',
    DeptCode: Number(formData.DeptCode) || 0,
    IsActive: Boolean(formData.IsActive),
    IsLocked: Boolean(formData.IsLocked),
    EmpAddress: formData.EmpAddress?.trim() || '',
    Salary: Number(formData.Salary) || 0,
    JoiningDate: joiningDate,
    EmpSecChk: formData.EmpSecChk?.trim() || '',
    UName: formData.UName || '',
    MachID: formData.MachID || '',
    UNameLM: formData.UNameLM || '',
    MachIDLM: formData.MachIDLM || '',
    UID: formData.UID || EMPTY_GUID,
  }
}
