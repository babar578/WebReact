import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { extractApiList } from '../utils/apiList'
import { emptyStore, normalizeStore, toMdItSTI_IMStore } from '../models/StoreModel'

/**
 * Inventory Store CRUD service — maps to tSC_StoresController endpoints.
 *
 * API integration:
 *   LIST        → GET  /api/tSC_Stores/GettSC_IMStoreAsync
 *   GET BY CODE → GET  /api/tSC_Stores/GettSC_IMStoreByCodeAsync?pStoreCode={code}
 *   SAVE        → POST /api/tSC_Stores/SaveUpdatetSC_IMStoreAsync  (pIsForSave: true,  pStoreCode: 0)
 *   UPDATE      → POST /api/tSC_Stores/SaveUpdatetSC_IMStoreAsync  (pIsForSave: false, pStoreCode: storeCode)
 *   DELETE      → POST /api/tSC_Stores/DeletetSC_IMStoreAsync
 *
 * Request envelope:
 *   { pIsForSave, pStoreCode, pMdItSTI_IMStore: { storeCode, storeName, … camelCase } }
 *
 * Audit fields (UName/ETime on insert, UNameLM/ETimeLM on update) are injected here — never from the form.
 */

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

/** Build criteria wrapper expected by tSC_StoresController */
function buildCriteria({ isForSave, storeCode, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pStoreCode: Number(storeCode) || 0,
    pMdItSTI_IMStore: model,
  }
}

export const storeService = {
  /** GET /api/tSC_Stores/GettSC_IMStoreAsync — store grid */
  async getStores() {
    const { data } = await apiClient.get(API_ENDPOINTS.TSC_STORES.LIST)
    return extractApiList(data).map(normalizeStore)
  },

  /**
   * GET /api/tSC_Stores/GettSC_IMStoreByCodeAsync
   * Query: pStoreCode (required), pIsForSave optional
   */
  async getStoreByCode(storeCode) {
    const code = Number(storeCode)
    if (!code) throw new Error('Store code is required')

    try {
      const { data } = await apiClient.get(API_ENDPOINTS.TSC_STORES.GET_BY_CODE, {
        params: { pStoreCode: code, pIsForSave: true },
      })
      if (data?.storeCode != null || data?.StoreCode != null) return normalizeStore(data)
    } catch {
      // GetByCode may fail — fall through to list lookup
    }

    const stores = await this.getStores()
    const match = stores.find((s) => Number(s.StoreCode) === code)
    if (!match) throw new Error('Store not found')
    return match
  },

  /**
   * POST /api/tSC_Stores/SaveUpdatetSC_IMStoreAsync
   * Create: pIsForSave true,  pStoreCode 0
   * Update: pIsForSave false, pStoreCode = existing storeCode
   */
  async saveStore(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()

    const model = isForSave
      ? toMdItSTI_IMStore(formData, { uName: username, machID: machId, eTime: now })
      : toMdItSTI_IMStore(formData, { uNameLM: username, machIDLM: machId, eTimeLM: now })

    const storeCode = isForSave ? 0 : model.storeCode

    const criteria = buildCriteria({
      isForSave,
      storeCode,
      model,
    })

    const { data } = await apiClient.post(API_ENDPOINTS.TSC_STORES.SAVE_UPDATE, criteria)
    return data
  },

  create(formData, auditUser) {
    return this.saveStore({ ...emptyStore(), ...formData, StoreCode: 0 }, {
      isForSave: true,
      auditUser,
    })
  },

  update(formData, auditUser) {
    return this.saveStore(formData, { isForSave: false, auditUser })
  },

  /**
   * POST /api/tSC_Stores/DeletetSC_IMStoreAsync
   * Locked records should be blocked in the UI before calling delete.
   */
  async deleteStore(storeCode, storeRow, auditUser) {
    const code = Number(storeCode)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const source = storeRow || (await this.getStoreByCode(code))
    const model = toMdItSTI_IMStore(source, {
      uName: username,
      machID: machId,
      storeCode: code,
    })

    const criteria = buildCriteria({
      isForSave: true,
      storeCode: code,
      model,
    })

    const { data } = await apiClient.post(API_ENDPOINTS.TSC_STORES.DELETE, criteria)
    return data
  },
}

export { emptyStore, normalizeStore }
