import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { emptyGlcl4, normalizeGlcl4, toApiPayload } from '../models/Glcl4Model'

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

export const glcl4Service = {
  /**
   * @param {{ timeout?: number }} [options] — longer timeout for large COA lists (AJV lookups)
   */
  async getGlcl4List(options = {}) {
    const { timeout } = options
    const config = timeout ? { timeout } : undefined
    const { data } = await apiClient.get(API_ENDPOINTS.TSTG_GLCL4.LIST, config)
    const rows = Array.isArray(data) ? data : []
    return rows.map(normalizeGlcl4)
  },

  async getGlcl4ByCode(glcl4Code) {
    const code = Number(glcl4Code)
    if (!code) throw new Error('GLCL4 code is required')

    try {
      const { data } = await apiClient.post(API_ENDPOINTS.TSTG_GLCL4.GET_BY_CODE, {
        pIsForSave: true,
        pGLCL4Code: code,
        pMdltSTG_GLCL4: toApiPayload(emptyGlcl4()),
      })
      if (data?.glcL4Code || data?.GLCL4Code) return normalizeGlcl4(data)
    } catch {
      /* fall through */
    }

    const list = await this.getGlcl4List()
    const match = list.find((r) => Number(r.GLCL4Code) === code)
    if (!match) throw new Error('Chart of Account Level 4 not found')
    return match
  },

  async saveGlcl4(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()
    const base = toApiPayload(formData)

    const payload = isForSave
      ? { ...base, UName: username, MachID: machId, ETime: now }
      : { ...base, UNameLM: username, MachIDLM: machId, ETimeLM: now }

    const criteria = {
      pIsForSave: Boolean(isForSave),
      pGLCL4Code: payload.GLCL4Code || 0,
      pMdltSTG_GLCL4: payload,
    }

    const { data } = await apiClient.post(API_ENDPOINTS.TSTG_GLCL4.SAVE_UPDATE, criteria)
    return data
  },

  create(formData, auditUser) {
    return this.saveGlcl4({ ...emptyGlcl4(), ...formData, GLCL4Code: 0 }, {
      isForSave: true,
      auditUser,
    })
  },

  update(formData, auditUser) {
    return this.saveGlcl4(formData, { isForSave: false, auditUser })
  },

  async deleteGlcl4(glcl4Code, row, auditUser) {
    const code = Number(glcl4Code)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const model = row
      ? toApiPayload(row)
      : toApiPayload(await this.getGlcl4ByCode(code))

    const criteria = {
      pIsForSave: true,
      pGLCL4Code: code,
      pMdltSTG_GLCL4: { ...model, GLCL4Code: code, UName: username, MachID: machId },
    }

    const { data } = await apiClient.delete(API_ENDPOINTS.TSTG_GLCL4.DELETE, { data: criteria })
    return data
  },
}

export { emptyGlcl4, normalizeGlcl4 }
