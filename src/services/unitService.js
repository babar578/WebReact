import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { emptyUnit, normalizeUnit, toMdl_tSTI_IMUnits } from '../models/UnitModel'

/**
 * Inventory Unit CRUD service — maps to tSC_UnitsController endpoints.
 *
 * API integration:
 *   LIST        → GET  /api/tSC_Units/GettSC_IMUnitAsync
 *   GET BY CODE → POST /api/tSC_Units/GettSC_IMUnitByCodeAsync
 *   SAVE        → POST /api/tSC_Units/SaveUpdateTSC_IMUnitAsync  (pIsForSave: true,  pUnitCode: 0)
 *   UPDATE      → POST /api/tSC_Units/SaveUpdateTSC_IMUnitAsync  (pIsForSave: false, pUnitCode: unitCode)
 *   DELETE      → POST /api/tSC_Units/DeleteTSC_IMUnitAsync
 *
 * Alternate save endpoint (not used by default — swap SAVE_UPDATE key in api.js if required):
 *   POST /api/tSC_Units/SaveUpdatetSC_IMUnitAsyncII
 *
 * Request envelope:
 *   { pIsForSave, pUnitCode, pXmlData: "", pMdl_tSTI_IMUnits: { unitCode, unitName, … camelCase } }
 */

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

/** Build criteria wrapper expected by tSC_UnitsController */
function buildCriteria({ isForSave, unitCode, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pUnitCode: Number(unitCode) || 0,
    pXmlData: '',
    pMdl_tSTI_IMUnits: model,
  }
}

export const unitService = {
  /** GET /api/tSC_Units/GettSC_IMUnitAsync — unit grid */
  async getUnits() {
    const { data } = await apiClient.get(API_ENDPOINTS.TSC_UNITS.LIST)
    const rows = Array.isArray(data) ? data : []
    return rows.map(normalizeUnit)
  },

  /**
   * POST /api/tSC_Units/GettSC_IMUnitByCodeAsync
   * Request: { pIsForSave: true, pUnitCode, pXmlData: "", pMdl_tSTI_IMUnits: { …empty model } }
   */
  async getUnitByCode(unitCode) {
    const code = Number(unitCode)
    if (!code) throw new Error('Unit code is required')

    try {
      const { data } = await apiClient.post(
        API_ENDPOINTS.TSC_UNITS.GET_BY_CODE,
        buildCriteria({ isForSave: true, unitCode: code, model: toMdl_tSTI_IMUnits(emptyUnit()) })
      )
      if (data?.unitCode != null || data?.UnitCode != null) return normalizeUnit(data)
    } catch {
      // GetByCode may fail — fall through to list lookup
    }

    const units = await this.getUnits()
    const match = units.find((u) => Number(u.UnitCode) === code)
    if (!match) throw new Error('Unit not found')
    return match
  },

  /**
   * POST /api/tSC_Units/SaveUpdateTSC_IMUnitAsync
   * Create: pIsForSave true,  pUnitCode 0
   * Update: pIsForSave false, pUnitCode = existing unitCode
   */
  async saveUnit(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()

    const model = isForSave
      ? toMdl_tSTI_IMUnits(formData, { uName: username, machID: machId, eTime: now })
      : toMdl_tSTI_IMUnits(formData, { uNameLM: username, machIDLM: machId, eTimeLM: now })

    const unitCode = isForSave ? 0 : model.unitCode

    const criteria = buildCriteria({
      isForSave,
      unitCode,
      model,
    })

    const { data } = await apiClient.post(API_ENDPOINTS.TSC_UNITS.SAVE_UPDATE, criteria)
    return data
  },

  create(formData, auditUser) {
    return this.saveUnit({ ...emptyUnit(), ...formData, UnitCode: 0 }, {
      isForSave: true,
      auditUser,
    })
  },

  update(formData, auditUser) {
    return this.saveUnit(formData, { isForSave: false, auditUser })
  },

  /**
   * POST /api/tSC_Units/DeleteTSC_IMUnitAsync
   * Request: { pIsForSave: true, pUnitCode, pXmlData: "", pMdl_tSTI_IMUnits: { unitCode, … } }
   */
  async deleteUnit(unitCode, unitRow, auditUser) {
    const code = Number(unitCode)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const source = unitRow || (await this.getUnitByCode(code))
    const model = toMdl_tSTI_IMUnits(source, {
      uName: username,
      machID: machId,
      unitCode: code,
    })

    const criteria = buildCriteria({
      isForSave: true,
      unitCode: code,
      model,
    })

    const { data } = await apiClient.post(API_ENDPOINTS.TSC_UNITS.DELETE, criteria)
    return data
  },
}

export { emptyUnit, normalizeUnit }
