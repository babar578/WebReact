import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { emptyType, normalizeType, toMdl_tSTI_IMTypes } from '../models/TypeModel'

/**
 * Inventory Type CRUD service — maps to tSC_TypesController endpoints.
 *
 * API integration:
 *   LIST        → GET  /api/tSC_Types/GettSC_IMTypeAsync
 *   GET BY CODE → POST /api/tSC_Types/GettSC_IMTypeByCodeAsync
 *   SAVE        → POST /api/tSC_Types/SaveUpdatetSC_IMTypeAsync  (pIsForSave: true,  pTypeCode: 0)
 *   UPDATE      → POST /api/tSC_Types/SaveUpdatetSC_IMTypeAsync  (pIsForSave: false, pTypeCode: typeCode)
 *   DELETE      → POST /api/tSC_Types/DeletetSC_IMTypeAsync
 *
 * Request envelope:
 *   { pIsForSave, pTypeCode, pXmlData: "", pMdl_tSTI_IMTypes: { typeCode, typeName, … camelCase } }
 */

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

/** Build criteria wrapper expected by tSC_TypesController */
function buildCriteria({ isForSave, typeCode, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pTypeCode: Number(typeCode) || 0,
    pXmlData: '',
    pMdl_tSTI_IMTypes: model,
  }
}

export const typeService = {
  /** GET /api/tSC_Types/GettSC_IMTypeAsync — type grid */
  async getTypes() {
    const { data } = await apiClient.get(API_ENDPOINTS.TSC_TYPES.LIST)
    const rows = Array.isArray(data) ? data : []
    return rows.map(normalizeType)
  },

  /**
   * POST /api/tSC_Types/GettSC_IMTypeByCodeAsync
   * Request: { pIsForSave: true, pTypeCode, pXmlData: "", pMdl_tSTI_IMTypes: { …empty model } }
   */
  async getTypeByCode(typeCode) {
    const code = Number(typeCode)
    if (!code) throw new Error('Type code is required')

    try {
      const { data } = await apiClient.post(
        API_ENDPOINTS.TSC_TYPES.GET_BY_CODE,
        buildCriteria({ isForSave: true, typeCode: code, model: toMdl_tSTI_IMTypes(emptyType()) })
      )
      if (data?.typeCode != null || data?.TypeCode != null) return normalizeType(data)
    } catch {
      // GetByCode may fail — fall through to list lookup
    }

    const types = await this.getTypes()
    const match = types.find((t) => Number(t.TypeCode) === code)
    if (!match) throw new Error('Type not found')
    return match
  },

  /**
   * POST /api/tSC_Types/SaveUpdatetSC_IMTypeAsync
   * Create: pIsForSave true,  pTypeCode 0
   * Update: pIsForSave false, pTypeCode = existing typeCode
   */
  async saveType(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()

    const model = isForSave
      ? toMdl_tSTI_IMTypes(formData, { uName: username, machID: machId, eTime: now })
      : toMdl_tSTI_IMTypes(formData, { uNameLM: username, machIDLM: machId, eTimeLM: now })

    const typeCode = isForSave ? 0 : model.typeCode

    const criteria = buildCriteria({
      isForSave,
      typeCode,
      model,
    })

    const { data } = await apiClient.post(API_ENDPOINTS.TSC_TYPES.SAVE_UPDATE, criteria)
    return data
  },

  create(formData, auditUser) {
    return this.saveType({ ...emptyType(), ...formData, TypeCode: 0 }, {
      isForSave: true,
      auditUser,
    })
  },

  update(formData, auditUser) {
    return this.saveType(formData, { isForSave: false, auditUser })
  },

  /**
   * POST /api/tSC_Types/DeletetSC_IMTypeAsync
   * Request: { pIsForSave: true, pTypeCode, pXmlData: "", pMdl_tSTI_IMTypes: { typeCode, … } }
   */
  async deleteType(typeCode, typeRow, auditUser) {
    const code = Number(typeCode)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const source = typeRow || (await this.getTypeByCode(code))
    const model = toMdl_tSTI_IMTypes(source, {
      uName: username,
      machID: machId,
      typeCode: code,
    })

    const criteria = buildCriteria({
      isForSave: true,
      typeCode: code,
      model,
    })

    const { data } = await apiClient.post(API_ENDPOINTS.TSC_TYPES.DELETE, criteria)
    return data
  },
}

export { emptyType, normalizeType }
