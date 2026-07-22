import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { extractApiList } from '../utils/apiList'
import { emptyImcl4, normalizeImcl4, toMdl_tSTI_IMIMCL4s } from '../models/Imcl4Model'

/**
 * Item Classification Level 4 (Items) CRUD service — tSC_IMCL4Controller.
 *
 * API mapping:
 *   getAll()     → GET  /api/tSC_IMCL4/GettSC_IMCL4Async
 *   getByCode()  → POST /api/tSC_IMCL4/GettSC_IMCL4ByCodeAsync
 *   save()       → POST /api/tSC_IMCL4/SaveUpdatetSC_IMCL4Async
 *   delete()     → POST /api/tSC_IMCL4/DeletetSC_IMCL4Async
 *   getPicker()  → POST /api/tSC_IMCL4/GettSC_IMCL4_SX_Picker_Async (future item picker UI)
 *
 * Lookup architecture: IMCL3, Group, Unit, Type, Sales/Purchase Tax via *LookupService.
 */

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

function buildCriteria({ isForSave, imcl4Code, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pIMCL4Code: Number(imcl4Code) || 0,
    pXmlData: '',
    pMdl_tSTI_IMIMCL4s: model,
  }
}

export const imcl4Service = {
  async getAll() {
    const { data } = await apiClient.get(API_ENDPOINTS.TSC_IMCL4.LIST)
    return extractApiList(data).map(normalizeImcl4)
  },

  async getByCode(imcl4Code) {
    const code = Number(imcl4Code)
    if (!code) throw new Error('Item code is required')

    try {
      const { data } = await apiClient.post(
        API_ENDPOINTS.TSC_IMCL4.GET_BY_CODE,
        buildCriteria({ isForSave: true, imcl4Code: code, model: toMdl_tSTI_IMIMCL4s(emptyImcl4()) })
      )
      if (data?.imcL4Code != null || data?.IMCL4Code != null) return normalizeImcl4(data)
    } catch {
      /* fall through */
    }

    const rows = await this.getAll()
    const match = rows.find((r) => Number(r.IMCL4Code) === code)
    if (!match) throw new Error('Item not found')
    return match
  },

  async save(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()

    const model = isForSave
      ? toMdl_tSTI_IMIMCL4s(formData, { uName: username, machID: machId, eTime: now })
      : toMdl_tSTI_IMIMCL4s(formData, { uNameLM: username, machIDLM: machId, eTimeLM: now })

    const imcl4Code = isForSave ? 0 : model.imcL4Code

    const { data } = await apiClient.post(
      API_ENDPOINTS.TSC_IMCL4.SAVE_UPDATE,
      buildCriteria({ isForSave, imcl4Code, model })
    )
    return data
  },

  async delete(imcl4Code, row, auditUser) {
    const code = Number(imcl4Code)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const source = row || (await this.getByCode(code))
    const model = toMdl_tSTI_IMIMCL4s(source, {
      uName: username,
      machID: machId,
      imcL4Code: code,
    })

    const { data } = await apiClient.post(
      API_ENDPOINTS.TSC_IMCL4.DELETE,
      buildCriteria({ isForSave: true, imcl4Code: code, model })
    )
    return data
  },

  /**
   * Future Picker API integration — item search/select dialogs will call this method.
   * Not wired to any UI component yet; criteria shape may expand when picker UX is defined.
   *
   * POST /api/tSC_IMCL4/GettSC_IMCL4_SX_Picker_Async
   */
  async getPicker(criteria = {}) {
    const { data } = await apiClient.post(API_ENDPOINTS.TSC_IMCL4.PICKER, {
      pFYCode: Number(criteria.pFYCode) || 0,
      pStoreCode: Number(criteria.pStoreCode) || 0,
      pDateAsOn: criteria.pDateAsOn || new Date().toISOString(),
      pXmlData: criteria.pXmlData || '',
    })
    return extractApiList(data)
  },
}

export { emptyImcl4, normalizeImcl4 }
