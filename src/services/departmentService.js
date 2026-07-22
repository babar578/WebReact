import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { emptyDepartment, normalizeDepartment, toApiPayload } from '../models/DepartmentModel'

/**
 * Department CRUD service — maps to tST_DeptsController endpoints.
 *
 * API integration:
 *   LIST        → GET  /api/tST_Depts/GettST_DeptAsync
 *   GET BY CODE → POST /api/tST_Depts/GettST_DeptByCodeAsync
 *   SAVE        → POST /api/tST_Depts/SaveUpdatetST_DeptAsync  (pIsForSave: true)
 *   UPDATE      → POST /api/tST_Depts/SaveUpdatetST_DeptAsync  (pIsForSave: false)
 *   DELETE      → POST /api/tST_Depts/DeletetST_DeptAsync
 */

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

export const departmentService = {
  /** GET /api/tST_Depts/GettST_DeptAsync — department grid */
  async getDepartments() {
    const { data } = await apiClient.get(API_ENDPOINTS.TST_DEPTS.LIST)
    const rows = Array.isArray(data) ? data : []
    return rows.map(normalizeDepartment)
  },

  /**
   * POST /api/tST_Depts/GettST_DeptByCodeAsync
   * Falls back to list lookup when GetByCode fails.
   */
  async getDepartmentByCode(deptCode) {
    const code = Number(deptCode)
    if (!code) throw new Error('Department code is required')

    try {
      const { data } = await apiClient.post(API_ENDPOINTS.TST_DEPTS.GET_BY_CODE, {
        pIsForSave: true,
        pDeptCode: code,
        pXmlData: '',
        pMdltST_Depts: toApiPayload(emptyDepartment()),
      })
      if (data?.deptCode || data?.DeptCode) return normalizeDepartment(data)
    } catch {
      // Fall through to list lookup
    }

    const departments = await this.getDepartments()
    const match = departments.find((d) => Number(d.DeptCode) === code)
    if (!match) throw new Error('Department not found')
    return match
  },

  /**
   * Save flow — POST /api/tST_Depts/SaveUpdatetST_DeptAsync
   * Audit fields injected from logged-in user.
   */
  async saveDepartment(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const base = toApiPayload(formData)

    const payload = isForSave
      ? { ...base, UName: username, MachID: machId }
      : { ...base, UNameLM: username, MachIDLM: machId }

    const criteria = {
      pIsForSave: Boolean(isForSave),
      pDeptCode: payload.DeptCode || 0,
      pXmlData: '',
      pMdltST_Depts: payload,
    }

    const { data } = await apiClient.post(API_ENDPOINTS.TST_DEPTS.SAVE_UPDATE, criteria)
    return data
  },

  create(formData, auditUser) {
    return this.saveDepartment({ ...emptyDepartment(), ...formData, DeptCode: 0 }, {
      isForSave: true,
      auditUser,
    })
  },

  update(formData, auditUser) {
    return this.saveDepartment(formData, { isForSave: false, auditUser })
  },

  /**
   * Delete flow — POST /api/tST_Depts/DeletetST_DeptAsync
   * Backend validator requires DeptName + MachID — pass full row from grid.
   */
  async deleteDepartment(deptCode, departmentRow, auditUser) {
    const code = Number(deptCode)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const model = departmentRow
      ? toApiPayload(departmentRow)
      : toApiPayload(await this.getDepartmentByCode(code))

    const criteria = {
      pIsForSave: true,
      pDeptCode: code,
      pXmlData: '',
      pMdltST_Depts: {
        ...model,
        DeptCode: code,
        UName: username,
        MachID: machId,
      },
    }

    const { data } = await apiClient.post(API_ENDPOINTS.TST_DEPTS.DELETE, criteria)
    return data
  },
}

export { emptyDepartment, normalizeDepartment }
