import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { emptyImcl3, normalizeImcl3, toMdl_tSTI_IMIMCL3s } from '../models/Imcl3Model'

/**
 * Item Classification Level 3 CRUD service — tSC_IMCL3Controller.
 *
 * API mapping:
 *   getAll()    → GET  /api/tSC_IMCL3/GettSC_IMCL3Async
 *   getByCode() → POST /api/tSC_IMCL3/GettSC_IMCL3ByCodeAsync
 *   save()      → POST /api/tSC_IMCL3/SaveUpdatetSC_IMCL3Async
 *   delete()    → POST /api/tSC_IMCL3/DeletetSC_IMCL3Async
 *
 * Group lookup: form stores GroupCode + GroupName via groupLookupService.
 * IMCL3 options are also exposed via imcl3LookupService for IMCL4 parent lookup.
 */

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

function buildCriteria({ isForSave, imcl3Code, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pIMCL3Code: Number(imcl3Code) || 0,
    pXmlData: '',
    pMdl_tSTI_IMIMCL3s: model,
  }
}

export const imcl3Service = {
  async getAll() {
    const { data } = await apiClient.get(API_ENDPOINTS.TSC_IMCL3.LIST)
    const rows = Array.isArray(data) ? data : []
    return rows.map(normalizeImcl3)
  },

  async getByCode(imcl3Code) {
    const code = Number(imcl3Code)
    if (!code) throw new Error('IMCL3 code is required')

    try {
      const { data } = await apiClient.post(
        API_ENDPOINTS.TSC_IMCL3.GET_BY_CODE,
        buildCriteria({ isForSave: true, imcl3Code: code, model: toMdl_tSTI_IMIMCL3s(emptyImcl3()) })
      )
      if (data?.imcL3Code != null || data?.IMCL3Code != null) return normalizeImcl3(data)
    } catch {
      /* fall through */
    }

    const rows = await this.getAll()
    const match = rows.find((r) => Number(r.IMCL3Code) === code)
    if (!match) throw new Error('Item Classification Level 3 not found')
    return match
  },

  async save(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()

    const model = isForSave
      ? toMdl_tSTI_IMIMCL3s(formData, { uName: username, machID: machId, eTime: now })
      : toMdl_tSTI_IMIMCL3s(formData, { uNameLM: username, machIDLM: machId, eTimeLM: now })

    const imcl3Code = isForSave ? 0 : model.imcL3Code

    const { data } = await apiClient.post(
      API_ENDPOINTS.TSC_IMCL3.SAVE_UPDATE,
      buildCriteria({ isForSave, imcl3Code, model })
    )
    return data
  },

  async delete(imcl3Code, row, auditUser) {
    const code = Number(imcl3Code)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const source = row || (await this.getByCode(code))
    const model = toMdl_tSTI_IMIMCL3s(source, {
      uName: username,
      machID: machId,
      imcL3Code: code,
    })

    const { data } = await apiClient.post(
      API_ENDPOINTS.TSC_IMCL3.DELETE,
      buildCriteria({ isForSave: true, imcl3Code: code, model })
    )
    return data
  },
}

export { emptyImcl3, normalizeImcl3 }
