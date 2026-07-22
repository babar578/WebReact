import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { emptyGlcl3, normalizeGlcl3, toApiPayload } from '../models/Glcl3Model'
import { extractApiList } from '../utils/apiList'

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

export const glcl3Service = {
  /** GET /api/tSTG_GLCL3/GettSTG_GLCL3Async */
  async getGlcl3List() {
    const { data } = await apiClient.get(API_ENDPOINTS.TSTG_GLCL3.LIST)
    const rows = extractApiList(data)
    return rows.map(normalizeGlcl3)
  },

  async getGlcl3ByCode(glcl3Code) {
    const code = Number(glcl3Code)
    if (!code) throw new Error('GLCL3 code is required')

    try {
      const { data } = await apiClient.post(API_ENDPOINTS.TSTG_GLCL3.GET_BY_CODE, {
        pIsForSave: true,
        pGLCL3Code: code,
        pMdltSTG_GLCL3: toApiPayload(emptyGlcl3()),
      })
      if (data?.glcL3Code || data?.GLCL3Code) return normalizeGlcl3(data)
    } catch {
      /* fall through */
    }

    const list = await this.getGlcl3List()
    const match = list.find((r) => Number(r.GLCL3Code) === code)
    if (!match) throw new Error('Chart of Account Level 3 not found')
    return match
  },

  async saveGlcl3(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()
    const base = toApiPayload(formData)

    const payload = isForSave
      ? { ...base, UName: username, MachID: machId, ETime: now }
      : { ...base, UNameLM: username, MachIDLM: machId, ETimeLM: now }

    const criteria = {
      pIsForSave: Boolean(isForSave),
      pGLCL3Code: payload.GLCL3Code || 0,
      pMdltSTG_GLCL3: payload,
    }

    const { data } = await apiClient.post(API_ENDPOINTS.TSTG_GLCL3.SAVE_UPDATE, criteria)
    return data
  },

  create(formData, auditUser) {
    return this.saveGlcl3({ ...emptyGlcl3(), ...formData, GLCL3Code: 0 }, {
      isForSave: true,
      auditUser,
    })
  },

  update(formData, auditUser) {
    return this.saveGlcl3(formData, { isForSave: false, auditUser })
  },

  async deleteGlcl3(glcl3Code, row, auditUser) {
    const code = Number(glcl3Code)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const model = row
      ? toApiPayload(row)
      : toApiPayload(await this.getGlcl3ByCode(code))

    const criteria = {
      pIsForSave: true,
      pGLCL3Code: code,
      pMdltSTG_GLCL3: { ...model, GLCL3Code: code, UName: username, MachID: machId },
    }

    const { data } = await apiClient.delete(API_ENDPOINTS.TSTG_GLCL3.DELETE, { data: criteria })
    return data
  },
}

export { emptyGlcl3, normalizeGlcl3 }
