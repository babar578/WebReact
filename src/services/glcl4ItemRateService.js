import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import {
  emptyGlcl4ItemRate,
  normalizeGlcl4ItemRate,
  toItemRateApiPayload,
} from '../models/Glcl4ItemRateModel'

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

function buildCriteria({ isForSave, code, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pGLCL4ItemRateCode: Number(code) || 0,
    pMdltSTG_GLCL4ItemRate: model,
  }
}

export const glcl4ItemRateService = {
  async getList() {
    const { data } = await apiClient.get(API_ENDPOINTS.TSTG_GLCL4_ITEM_RATE.LIST)
    const rows = Array.isArray(data) ? data : []
    return rows.map(normalizeGlcl4ItemRate)
  },

  /**
   * Prefer dedicated by-GLCL4 endpoint; fall back to full list filter.
   * @param {number} glcl4Code
   */
  async getByGlcl4Code(glcl4Code) {
    const code = Number(glcl4Code)
    if (!code) return []

    try {
      const { data } = await apiClient.get(
        `${API_ENDPOINTS.TSTG_GLCL4_ITEM_RATE.LIST_BY_GLCL4}?pGLCL4Code=${code}`
      )
      if (Array.isArray(data)) return data.map(normalizeGlcl4ItemRate)
    } catch {
      /* fall through */
    }

    try {
      const { data } = await apiClient.post(API_ENDPOINTS.TSTG_GLCL4_ITEM_RATE.LIST_BY_GLCL4, {
        pGLCL4Code: code,
      })
      if (Array.isArray(data)) return data.map(normalizeGlcl4ItemRate)
    } catch {
      /* fall through */
    }

    const all = await this.getList()
    return all.filter((r) => Number(r.GLCL4Code) === code)
  },

  async save(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()
    const base = toItemRateApiPayload(formData)

    const payload = isForSave
      ? { ...base, UName: username, MachID: machId, ETime: now }
      : { ...base, UNameLM: username, MachIDLM: machId, ETimeLM: now }

    const criteria = buildCriteria({
      isForSave,
      code: payload.GLCL4ItemRateCode,
      model: payload,
    })

    const { data } = await apiClient.post(
      API_ENDPOINTS.TSTG_GLCL4_ITEM_RATE.SAVE_UPDATE,
      criteria
    )
    return data
  },

  create(formData, auditUser) {
    return this.save(
      { ...emptyGlcl4ItemRate(), ...formData, GLCL4ItemRateCode: 0 },
      { isForSave: true, auditUser }
    )
  },

  update(formData, auditUser) {
    return this.save(formData, { isForSave: false, auditUser })
  },

  async delete(itemRateCode, row, auditUser) {
    const code = Number(itemRateCode)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const model = row
      ? toItemRateApiPayload(row)
      : toItemRateApiPayload({ ...emptyGlcl4ItemRate(), GLCL4ItemRateCode: code })

    const criteria = buildCriteria({
      isForSave: true,
      code,
      model: { ...model, GLCL4ItemRateCode: code, UName: username, MachID: machId },
    })

    const { data } = await apiClient.post(API_ENDPOINTS.TSTG_GLCL4_ITEM_RATE.DELETE, criteria)
    return data
  },
}

export { emptyGlcl4ItemRate, normalizeGlcl4ItemRate }
