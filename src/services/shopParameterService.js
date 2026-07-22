import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import {
  emptyShopParameter,
  normalizeShopParameter,
  toMdltST_Prms,
} from '../models/ShopParameterModel'

/**
 * Shop Parameter CRUD service — maps to tST_PrmsController endpoints.
 *
 * Generic architecture:
 *   ONE service serves Area, Zone, Territory, Distribution, Division, Channel, Sub Channel.
 *   prmType filtering happens in the hook/UI after GET — no per-type API calls.
 *
 * API integration:
 *   LIST        → GET  /api/tST_Prms/GettST_PrmsAsync
 *   GET BY CODE → POST /api/tST_Prms/GettST_PrmsByCodeAsync
 *   SAVE        → POST /api/tST_Prms/SaveUpdatetST_PrmsAsync  (pPrmCode: 0 on create)
 *   UPDATE      → POST /api/tST_Prms/SaveUpdatetST_PrmsAsync  (pPrmCode: existing code)
 *   DELETE      → POST /api/tST_Prms/DeletetST_PrmsAsync
 *
 * Save payload envelope:
 *   { pIsForSave, pPrmsCode, pMdltST_Prmss: { PrmCode, PrmName, PrmType, … } }
 *
 * Delete payload envelope:
 *   { pIsForSave: true, pPrmsCode, pMdltST_Prmss: { PrmCode, UName, MachID } }
 */

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

/** Build criteria wrapper expected by tST_PrmsController (Mdl_tST_PrmsCriteria) */
function buildCriteria({ isForSave, prmCode, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pPrmsCode: Number(prmCode) || 0,
    pMdltST_Prmss: model,
  }
}

export const shopParameterService = {
  /**
   * GET /api/tST_Prms/GettST_PrmsAsync — returns ALL parameter records.
   * Filter by prmType in the hook or list component after this call.
   */
  async getParameters() {
    const { data } = await apiClient.get(API_ENDPOINTS.TST_PRMS.LIST)
    const rows = Array.isArray(data) ? data : []
    return rows.map(normalizeShopParameter)
  },

  /**
   * POST /api/tST_Prms/GettST_PrmsByCodeAsync
   * Request: { pIsForSave: true, pPrmsCode, pMdltST_Prmss: null }
   */
  async getParameterByCode(prmCode) {
    const code = Number(prmCode)
    if (!code) throw new Error('Parameter code is required')

    try {
      const { data } = await apiClient.post(
        API_ENDPOINTS.TST_PRMS.GET_BY_CODE,
        buildCriteria({ isForSave: true, prmCode: code, model: null })
      )
      if (data?.prmCode != null || data?.PrmCode != null) return normalizeShopParameter(data)
    } catch {
      // GetByCode may fail — fall through to list lookup
    }

    const parameters = await this.getParameters()
    const match = parameters.find((p) => Number(p.PrmCode) === code)
    if (!match) throw new Error('Parameter not found')
    return match
  },

  /**
   * POST /api/tST_Prms/SaveUpdatetST_PrmsAsync
   * Create: pPrmsCode 0, pIsForSave true, prmType from route
   * Update: pPrmsCode = existing PrmCode, pIsForSave false
   */
  async saveParameter(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()

    const model = isForSave
      ? toMdltST_Prms(formData, { UName: username, MachID: machId, ETime: now })
      : toMdltST_Prms(formData, { UNameLM: username, MachIDLM: machId, ETimeLM: now })

    const prmCode = isForSave ? 0 : model.PrmCode

    const criteria = buildCriteria({
      isForSave,
      prmCode,
      model,
    })

    const { data } = await apiClient.post(API_ENDPOINTS.TST_PRMS.SAVE_UPDATE, criteria)
    return data
  },

  create(formData, auditUser) {
    return this.saveParameter(
      { ...emptyShopParameter(formData.PrmType), ...formData, PrmCode: 0 },
      { isForSave: true, auditUser }
    )
  },

  update(formData, auditUser) {
    return this.saveParameter(formData, { isForSave: false, auditUser })
  },

  /**
   * POST /api/tST_Prms/DeletetST_PrmsAsync
   * Delete requires pMdltST_Prmss with UName + MachID (per Serv_tST_Prms).
   */
  async deleteParameter(prmCode, parameterRow, auditUser) {
    const code = Number(prmCode)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const source = parameterRow || (await this.getParameterByCode(code))
    const model = toMdltST_Prms(source, {
      UName: username,
      MachID: machId,
      PrmCode: code,
    })

    const criteria = buildCriteria({
      isForSave: true,
      prmCode: code,
      model,
    })

    const { data } = await apiClient.post(API_ENDPOINTS.TST_PRMS.DELETE, criteria)
    return data
  },
}

export { emptyShopParameter, normalizeShopParameter }
