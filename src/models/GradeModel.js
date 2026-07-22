/**
 * Grade model — mirrors MdItSTI_IMGrades from bmSmartX inventory setups.
 *
 * UI/form state uses PascalCase (GradeCode, GradeName, …).
 * API requests use camelCase (gradeCode, gradeName, …) per tSTI_IMGradesController contract.
 */

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

/** Default empty grade — GradeCode 0 signals new record to SaveUpdatetSTI_IMGradesAsync */
export function emptyGrade() {
  return {
    GradeCode: 0,
    GradeName: '',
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
export function normalizeGrade(grade) {
  if (!grade) return emptyGrade()

  return {
    GradeCode: grade.GradeCode ?? grade.gradeCode ?? 0,
    GradeName: grade.GradeName || grade.gradeName || '',
    IsActive: grade.IsActive ?? grade.isActive ?? true,
    IsLocked: grade.IsLocked ?? grade.isLocked ?? false,
    UName: grade.UName || grade.uName || '',
    MachID: grade.MachID || grade.machID || '',
    ETime: grade.ETime ?? grade.eTime ?? null,
    UNameLM: grade.UNameLM || grade.uNameLM || '',
    MachIDLM: grade.MachIDLM || grade.machIDLM || '',
    ETimeLM: grade.ETimeLM ?? grade.eTimeLM ?? null,
    UID: grade.UID || grade.uid || EMPTY_GUID,
  }
}

/**
 * Build pMdItSTI_IMGrades body for SaveUpdatetSTI_IMGradesAsync / DeletetSTI_IMGradesAsync.
 * Property names must be camelCase to match the API contract.
 */
export function toMdItSTI_IMGrades(formData, audit = {}) {
  return {
    gradeCode: Number(formData.GradeCode ?? formData.gradeCode ?? audit.gradeCode) || 0,
    gradeName: (formData.GradeName ?? formData.gradeName ?? '').trim(),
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
