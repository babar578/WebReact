import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { emptyGlcl2, normalizeGlcl2, toApiPayload } from '../models/Glcl2Model'

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

export const glcl2Service = {
  async getGlcl2List() {
    const { data } = await apiClient.get(API_ENDPOINTS.TSTG_GLCL2.LIST)
    const rows = Array.isArray(data) ? data : []
    return rows.map(normalizeGlcl2)
  },

  async getGlcl2ByCode(glcl2Code) {
    const code = Number(glcl2Code)
    if (!code) throw new Error('GLCL2 code is required')

    try {
      const { data } = await apiClient.post(API_ENDPOINTS.TSTG_GLCL2.GET_BY_CODE, {
        pIsForSave: true,
        pGLCL2Code: code,
        pMdltSTG_GLCL2: toApiPayload(emptyGlcl2()),
      })
      if (data?.glcL2Code || data?.GLCL2Code) return normalizeGlcl2(data)
    } catch {
      /* fall through */
    }

    const list = await this.getGlcl2List()
    const match = list.find((r) => Number(r.GLCL2Code) === code)
    if (!match) throw new Error('Chart of Account Level 2 not found')
    return match
  },

  async saveGlcl2(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()
    const base = toApiPayload(formData)

    const payload = isForSave
      ? { ...base, UName: username, MachID: machId, ETime: now }
      : { ...base, UNameLM: username, MachIDLM: machId, ETimeLM: now }

    const criteria = {
      pIsForSave: Boolean(isForSave),
      pGLCL2Code: payload.GLCL2Code || 0,
      pMdltSTG_GLCL2: payload,
    }

    const { data } = await apiClient.post(API_ENDPOINTS.TSTG_GLCL2.SAVE_UPDATE, criteria)
    return data
  },

  create(formData, auditUser) {
    return this.saveGlcl2({ ...emptyGlcl2(), ...formData, GLCL2Code: 0 }, {
      isForSave: true,
      auditUser,
    })
  },

  update(formData, auditUser) {
    return this.saveGlcl2(formData, { isForSave: false, auditUser })
  },

  async deleteGlcl2(glcl2Code, row, auditUser) {
    const code = Number(glcl2Code)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const model = row
      ? toApiPayload(row)
      : toApiPayload(await this.getGlcl2ByCode(code))

    const criteria = {
      pIsForSave: true,
      pGLCL2Code: code,
      pMdltSTG_GLCL2: { ...model, GLCL2Code: code, UName: username, MachID: machId },
    }

    const { data } = await apiClient.delete(API_ENDPOINTS.TSTG_GLCL2.DELETE, { data: criteria })
    return data
  },
}

export { emptyGlcl2, normalizeGlcl2 }
