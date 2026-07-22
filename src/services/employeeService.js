import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { emptyEmployee, normalizeEmployee, toApiPayload } from '../models/EmployeeModel'

/**
 * Employee CRUD service — maps to tST_EmpsController endpoints.
 *
 * API integration:
 *   LIST        → GET  /api/tST_Emps/GettST_EmpAsync
 *   GET BY CODE → POST /api/tST_Emps/GettST_EmpByCodeAsync
 *   SAVE        → POST /api/tST_Emps/SaveUpdatetST_EmpAsync  (pIsForSave: true)
 *   UPDATE      → POST /api/tST_Emps/SaveUpdatetST_EmpAsync  (pIsForSave: false)
 *   DELETE      → POST /api/tST_Emps/DeletetST_EmpAsync
 */

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

export const employeeService = {
  /** GET /api/tST_Emps/GettST_EmpAsync — employee grid */
  async getEmployees() {
    const { data } = await apiClient.get(API_ENDPOINTS.TST_EMPS.LIST)
    const rows = Array.isArray(data) ? data : []
    return rows.map(normalizeEmployee)
  },

  /**
   * POST /api/tST_Emps/GettST_EmpByCodeAsync
   * Loads a single employee for edit/view. Falls back to list lookup on API error.
   */
  async getEmployeeByCode(empCode) {
    const code = Number(empCode)
    if (!code) throw new Error('Employee code is required')

    try {
      const { data } = await apiClient.post(API_ENDPOINTS.TST_EMPS.GET_BY_CODE, {
        pIsForSave: true,
        pEmpCode: code,
        pXmlData: '',
        pMdltST_Emps: toApiPayload(emptyEmployee()),
      })
      if (data?.empCode || data?.EmpCode) return normalizeEmployee(data)
    } catch {
      // Fall through to list lookup
    }

    const employees = await this.getEmployees()
    const match = employees.find((e) => Number(e.EmpCode) === code)
    if (!match) throw new Error('Employee not found')
    return match
  },

  /**
   * Save flow — POST /api/tST_Emps/SaveUpdatetST_EmpAsync
   * Audit fields (UName/MachID on create, UNameLM/MachIDLM on update) from logged-in user.
   */
  async saveEmployee(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const base = toApiPayload(formData)

    const payload = isForSave
      ? { ...base, UName: username, MachID: machId }
      : { ...base, UNameLM: username, MachIDLM: machId }

    const criteria = {
      pIsForSave: Boolean(isForSave),
      pEmpCode: payload.EmpCode || 0,
      pXmlData: '',
      pMdltST_Emps: payload,
    }

    const { data } = await apiClient.post(API_ENDPOINTS.TST_EMPS.SAVE_UPDATE, criteria)
    return data
  },

  /** Create — empCode 0, pIsForSave: true */
  create(formData, auditUser) {
    return this.saveEmployee({ ...emptyEmployee(), ...formData, EmpCode: 0 }, {
      isForSave: true,
      auditUser,
    })
  },

  /** Update — existing empCode, pIsForSave: false */
  update(formData, auditUser) {
    return this.saveEmployee(formData, { isForSave: false, auditUser })
  },

  /**
   * Delete flow — POST /api/tST_Emps/DeletetST_EmpAsync
   * Pass full row from grid when available (backend may validate required fields).
   */
  async deleteEmployee(empCode, employeeRow, auditUser) {
    const code = Number(empCode)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const model = employeeRow
      ? toApiPayload(employeeRow)
      : toApiPayload(await this.getEmployeeByCode(code))

    const criteria = {
      pIsForSave: true,
      pEmpCode: code,
      pXmlData: '',
      pMdltST_Emps: {
        ...model,
        EmpCode: code,
        UName: username,
        MachID: machId,
      },
    }

    const { data } = await apiClient.post(API_ENDPOINTS.TST_EMPS.DELETE, criteria)
    return data
  },
}

export { emptyEmployee, normalizeEmployee }
