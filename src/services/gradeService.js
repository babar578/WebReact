import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { emptyGrade, normalizeGrade, toMdItSTI_IMGrades } from '../models/GradeModel'
/**
 * Inventory Grade CRUD service — maps to tSTI_IMGradesController endpoints.
 *
 * API integration:
 *   LIST        → GET  /api/tSTI_IMGrades/GettSTI_IMGradesAsync
 *   GET BY CODE → POST /api/tSTI_IMGrades/GettSTI_IMGradeByCodeAsync
 *   SAVE        → POST /api/tSTI_IMGrades/SaveUpdatetSTI_IMGradesAsync  (pIsForSave: true,  pGradeCode: 0)
 *   UPDATE      → POST /api/tSTI_IMGrades/SaveUpdatetSTI_IMGradesAsync  (pIsForSave: false, pGradeCode: gradeCode)
 *   DELETE      → POST /api/tSTI_IMGrades/DeletetSTI_IMGradesAsync
 *
 * Request envelope:
 *   { pIsForSave, pGradeCode, pXmlData: "", pMdItSTI_IMGrades: { gradeCode, gradeName, … camelCase } }
 */

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

/** Build criteria wrapper expected by tSTI_IMGradesController */
function buildCriteria({ isForSave, gradeCode, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pGradeCode: Number(gradeCode) || 0,
    pXmlData: '',
    pMdItSTI_IMGrades: model,
  }
}

export const gradeService = {
  /** GET /api/tSTI_IMGrades/GettSTI_IMGradesAsync — grade grid */
  async getGrades() {
    const { data } = await apiClient.get(API_ENDPOINTS.TSTI_IMGRADES.LIST)
    const rows = Array.isArray(data) ? data : []
    return rows.map(normalizeGrade)
  },

  /**
   * POST /api/tSTI_IMGrades/GettSTI_IMGradeByCodeAsync
   * Request: { pIsForSave: true, pGradeCode, pXmlData: "", pMdItSTI_IMGrades: { …empty model } }
   */
  async getGradeByCode(gradeCode) {
    const code = Number(gradeCode)
    if (!code) throw new Error('Grade code is required')

    try {
      const { data } = await apiClient.post(
        API_ENDPOINTS.TSTI_IMGRADES.GET_BY_CODE,
        buildCriteria({ isForSave: true, gradeCode: code, model: toMdItSTI_IMGrades(emptyGrade()) })
      )
      if (data?.gradeCode != null || data?.GradeCode != null) return normalizeGrade(data)
    } catch {
      // GetByCode may fail — fall through to list lookup
    }

    const grades = await this.getGrades()
    const match = grades.find((g) => Number(g.GradeCode) === code)
    if (!match) throw new Error('Grade not found')
    return match
  },

  /**
   * POST /api/tSTI_IMGrades/SaveUpdatetSTI_IMGradesAsync
   * Create: pIsForSave true,  pGradeCode 0
   * Update: pIsForSave false, pGradeCode = existing gradeCode
   */
  async saveGrade(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()

    const model = isForSave
      ? toMdItSTI_IMGrades(formData, { uName: username, machID: machId, eTime: now })
      : toMdItSTI_IMGrades(formData, { uNameLM: username, machIDLM: machId, eTimeLM: now })

    const gradeCode = isForSave ? 0 : model.gradeCode

    const criteria = buildCriteria({
      isForSave,
      gradeCode,
      model,
    })

    const { data } = await apiClient.post(API_ENDPOINTS.TSTI_IMGRADES.SAVE_UPDATE, criteria)
    return data
  },

  create(formData, auditUser) {
    return this.saveGrade({ ...emptyGrade(), ...formData, GradeCode: 0 }, {
      isForSave: true,
      auditUser,
    })
  },

  update(formData, auditUser) {
    return this.saveGrade(formData, { isForSave: false, auditUser })
  },

  /**
   * POST /api/tSTI_IMGrades/DeletetSTI_IMGradesAsync
   * Request: { pIsForSave: true, pGradeCode, pXmlData: "", pMdItSTI_IMGrades: { gradeCode, … } }
   */
  async deleteGrade(gradeCode, gradeRow, auditUser) {
    const code = Number(gradeCode)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const source = gradeRow || (await this.getGradeByCode(code))
    const model = toMdItSTI_IMGrades(source, {
      uName: username,
      machID: machId,
      gradeCode: code,
    })

    const criteria = buildCriteria({
      isForSave: true,
      gradeCode: code,
      model,
    })

    const { data } = await apiClient.post(API_ENDPOINTS.TSTI_IMGRADES.DELETE, criteria)
    return data
  },
}

export { emptyGrade, normalizeGrade }
