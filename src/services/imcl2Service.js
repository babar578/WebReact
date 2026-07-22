import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { emptyImcl2, normalizeImcl2, toMdl_tSTI_IMIMCL2s } from '../models/Imcl2Model'

/**
 * Item Classification Level 2 CRUD service — tSC_IMCL2Controller.
 *
 * API mapping:
 *   getAll()    → GET  /api/tSC_IMCL2/GettSC_IMCL2Async
 *   getByCode() → POST /api/tSC_IMCL2/GettSC_IMCL2ByCodeAsync
 *   save()      → POST /api/tSC_IMCL2/SaveUpdatetSC_IMCL2Async
 *   delete()    → POST /api/tSC_IMCL2/DeletetSC_IMCL2Async
 *
 * Parent-child: IMCL2 belongs to IMCL1 (imcL1Code). IMCL2Name is auto-generated in the form.
 */

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

function buildCriteria({ isForSave, imcl2Code, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pIMCL2Code: Number(imcl2Code) || 0,
    pXmlData: '',
    pMdl_tSTI_IMIMCL2s: model,
  }
}

export const imcl2Service = {
  async getAll() {
    const { data } = await apiClient.get(API_ENDPOINTS.TSC_IMCL2.LIST)
    const rows = Array.isArray(data) ? data : []
    return rows.map(normalizeImcl2)
  },

  async getByCode(imcl2Code) {
    const code = Number(imcl2Code)
    if (!code) throw new Error('IMCL2 code is required')

    try {
      const { data } = await apiClient.post(
        API_ENDPOINTS.TSC_IMCL2.GET_BY_CODE,
        buildCriteria({ isForSave: true, imcl2Code: code, model: toMdl_tSTI_IMIMCL2s(emptyImcl2()) })
      )
      if (data?.imcL2Code != null || data?.IMCL2Code != null) return normalizeImcl2(data)
    } catch {
      /* fall through */
    }

    const rows = await this.getAll()
    const match = rows.find((r) => Number(r.IMCL2Code) === code)
    if (!match) throw new Error('Item Classification Level 2 not found')
    return match
  },

  async save(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()

    const model = isForSave
      ? toMdl_tSTI_IMIMCL2s(formData, { uName: username, machID: machId, eTime: now })
      : toMdl_tSTI_IMIMCL2s(formData, { uNameLM: username, machIDLM: machId, eTimeLM: now })

    const imcl2Code = isForSave ? 0 : model.imcL2Code

    const { data } = await apiClient.post(
      API_ENDPOINTS.TSC_IMCL2.SAVE_UPDATE,
      buildCriteria({ isForSave, imcl2Code, model })
    )
    return data
  },

  async delete(imcl2Code, row, auditUser) {
    const code = Number(imcl2Code)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const source = row || (await this.getByCode(code))
    const model = toMdl_tSTI_IMIMCL2s(source, {
      uName: username,
      machID: machId,
      imcL2Code: code,
    })

    const { data } = await apiClient.post(
      API_ENDPOINTS.TSC_IMCL2.DELETE,
      buildCriteria({ isForSave: true, imcl2Code: code, model })
    )
    return data
  },
}

export { emptyImcl2, normalizeImcl2 }
