import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { emptyImcl1, normalizeImcl1, toMdl_tSTI_IMIMCL1s } from '../models/Imcl1Model'

/**
 * Item Classification Level 1 CRUD service — tSC_IMCL1Controller.
 *
 * API mapping:
 *   getAll()    → GET  /api/tSC_IMCL1/GettSC_IMCL1Async
 *   getByCode() → POST /api/tSC_IMCL1/GettSC_IMCL1ByCodeAsync
 *   save()      → POST /api/tSC_IMCL1/SaveUpdatetSC_IMCL1Async
 *   delete()    → POST /api/tSC_IMCL1/DeletetSC_IMCL1Async
 *
 * Request envelope (Swagger):
 *   { pIsForSave, pIMCL1Code, pXmlData: "", pMdl_tSTI_IMIMCL1s: { imcL1Code, imcL1Name, … } }
 */

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

function buildCriteria({ isForSave, imcl1Code, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pIMCL1Code: Number(imcl1Code) || 0,
    pXmlData: '',
    pMdl_tSTI_IMIMCL1s: model,
  }
}

export const imcl1Service = {
  async getAll() {
    const { data } = await apiClient.get(API_ENDPOINTS.TSC_IMCL1.LIST)
    const rows = Array.isArray(data) ? data : []
    return rows.map(normalizeImcl1)
  },

  async getByCode(imcl1Code) {
    const code = Number(imcl1Code)
    if (!code) throw new Error('IMCL1 code is required')

    try {
      const { data } = await apiClient.post(
        API_ENDPOINTS.TSC_IMCL1.GET_BY_CODE,
        buildCriteria({ isForSave: true, imcl1Code: code, model: toMdl_tSTI_IMIMCL1s(emptyImcl1()) })
      )
      if (data?.imcL1Code != null || data?.IMCL1Code != null) return normalizeImcl1(data)
    } catch {
      /* fall through to list lookup */
    }

    const rows = await this.getAll()
    const match = rows.find((r) => Number(r.IMCL1Code) === code)
    if (!match) throw new Error('Item Classification Level 1 not found')
    return match
  },

  async save(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()

    const model = isForSave
      ? toMdl_tSTI_IMIMCL1s(formData, { uName: username, machID: machId, eTime: now })
      : toMdl_tSTI_IMIMCL1s(formData, { uNameLM: username, machIDLM: machId, eTimeLM: now })

    const imcl1Code = isForSave ? 0 : model.imcL1Code

    const { data } = await apiClient.post(
      API_ENDPOINTS.TSC_IMCL1.SAVE_UPDATE,
      buildCriteria({ isForSave, imcl1Code, model })
    )
    return data
  },

  async delete(imcl1Code, row, auditUser) {
    const code = Number(imcl1Code)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const source = row || (await this.getByCode(code))
    const model = toMdl_tSTI_IMIMCL1s(source, {
      uName: username,
      machID: machId,
      imcL1Code: code,
    })

    const { data } = await apiClient.post(
      API_ENDPOINTS.TSC_IMCL1.DELETE,
      buildCriteria({ isForSave: true, imcl1Code: code, model })
    )
    return data
  },
}

export { emptyImcl1, normalizeImcl1 }
