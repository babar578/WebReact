import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { emptyGlcl1, normalizeGlcl1, toApiPayload } from '../models/Glcl1Model'

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

export const glcl1Service = {
  async getGlcl1List() {
    const { data } = await apiClient.get(API_ENDPOINTS.TSTG_GLCL1.LIST)
    const rows = Array.isArray(data) ? data : []
    return rows.map(normalizeGlcl1)
  },

  async getGlcl1ByCode(glcl1Code) {
    const code = Number(glcl1Code)
    if (!code) throw new Error('GLCL1 code is required')

    try {
      const { data } = await apiClient.post(API_ENDPOINTS.TSTG_GLCL1.GET_BY_CODE, {
        pIsForSave: true,
        pGLCL1Code: code,
        pMdltSTG_GLCL1: toApiPayload(emptyGlcl1()),
      })
      if (data?.glcL1Code || data?.GLCL1Code) return normalizeGlcl1(data)
    } catch {
      /* fall through */
    }

    const list = await this.getGlcl1List()
    const match = list.find((r) => Number(r.GLCL1Code) === code)
    if (!match) throw new Error('Chart of Account Level 1 not found')
    return match
  },

  async saveGlcl1(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()
    const base = toApiPayload(formData)

    const payload = isForSave
      ? { ...base, UName: username, MachID: machId, ETime: now }
      : { ...base, UNameLM: username, MachIDLM: machId, ETimeLM: now }

    const criteria = {
      pIsForSave: Boolean(isForSave),
      pGLCL1Code: payload.GLCL1Code || 0,
      pMdltSTG_GLCL1: payload,
    }

    const { data } = await apiClient.post(API_ENDPOINTS.TSTG_GLCL1.SAVE_UPDATE, criteria)
    return data
  },

  create(formData, auditUser) {
    return this.saveGlcl1({ ...emptyGlcl1(), ...formData, GLCL1Code: 0 }, {
      isForSave: true,
      auditUser,
    })
  },

  update(formData, auditUser) {
    return this.saveGlcl1(formData, { isForSave: false, auditUser })
  },

  async deleteGlcl1(glcl1Code, row, auditUser) {
    const code = Number(glcl1Code)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const model = row
      ? toApiPayload(row)
      : toApiPayload(await this.getGlcl1ByCode(code))

    const criteria = {
      pIsForSave: true,
      pGLCL1Code: code,
      pMdltSTG_GLCL1: { ...model, GLCL1Code: code, UName: username, MachID: machId },
    }

    const { data } = await apiClient.delete(API_ENDPOINTS.TSTG_GLCL1.DELETE, { data: criteria })
    return data
  },
}

export { emptyGlcl1, normalizeGlcl1 }
