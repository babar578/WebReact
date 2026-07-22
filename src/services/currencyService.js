import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { emptyCurrency, normalizeCurrency, toMdltST_Cur } from '../models/CurrencyModel'

/**
 * Currency CRUD service — maps to tST_CursController endpoints.
 *
 * API integration:
 *   LIST        → GET    /api/tST_Curs/GettST_CurAsync
 *   GET BY CODE → POST   /api/tST_Curs/GettST_CurByCodeAsync
 *   SAVE        → POST   /api/tST_Curs/SaveUpdatetST_CurAsync  (pIsForSave: true,  pCurCode: 0)
 *   UPDATE      → POST   /api/tST_Curs/SaveUpdatetST_CurAsync  (pIsForSave: false, pCurCode: curCode)
 *   DELETE      → DELETE /api/tST_Curs/DeletetSC_CurAsync       (body via axios { data })
 *
 * Request envelope (save/update/delete):
 *   { pIsForSave, pCurCode, pXmlData: "", pMdltST_Cur: { curCode, curName, … camelCase } }
 */

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

/** Build criteria wrapper expected by tST_CursController */
function buildCriteria({ isForSave, curCode, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pCurCode: Number(curCode) || 0,
    pXmlData: '',
    pMdltST_Cur: model,
  }
}

export const currencyService = {
  /** GET /api/tST_Curs/GettST_CurAsync — currency grid */
  async getCurrencies() {
    const { data } = await apiClient.get(API_ENDPOINTS.TST_CURS.LIST)
    const rows = Array.isArray(data) ? data : []
    return rows.map(normalizeCurrency)
  },

  /**
   * POST /api/tST_Curs/GettST_CurByCodeAsync
   * Request: { pIsForSave: true, pCurCode, pXmlData: "", pMdltST_Cur: { …empty model } }
   */
  async getCurrencyByCode(curCode) {
    const code = Number(curCode)
    if (!code) throw new Error('Currency code is required')

    try {
      const { data } = await apiClient.post(
        API_ENDPOINTS.TST_CURS.GET_BY_CODE,
        buildCriteria({ isForSave: true, curCode: code, model: toMdltST_Cur(emptyCurrency()) })
      )
      if (data?.curCode != null || data?.CurCode != null) return normalizeCurrency(data)
    } catch {
      // GetByCode may fail — fall through to list lookup
    }

    const currencies = await this.getCurrencies()
    const match = currencies.find((c) => Number(c.CurCode) === code)
    if (!match) throw new Error('Currency not found')
    return match
  },

  /**
   * POST /api/tST_Curs/SaveUpdatetST_CurAsync
   * Create: pIsForSave true,  pCurCode 0
   * Update: pIsForSave false, pCurCode = existing curCode
   */
  async saveCurrency(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()

    const model = isForSave
      ? toMdltST_Cur(formData, { uName: username, machID: machId, eTime: now })
      : toMdltST_Cur(formData, { uNameLM: username, machIDLM: machId, eTimeLM: now })

    const curCode = isForSave ? 0 : model.curCode

    const criteria = buildCriteria({
      isForSave,
      curCode,
      model,
    })

    const { data } = await apiClient.post(API_ENDPOINTS.TST_CURS.SAVE_UPDATE, criteria)
    return data
  },

  create(formData, auditUser) {
    return this.saveCurrency({ ...emptyCurrency(), ...formData, CurCode: 0 }, {
      isForSave: true,
      auditUser,
    })
  },

  update(formData, auditUser) {
    return this.saveCurrency(formData, { isForSave: false, auditUser })
  },

  /**
   * DELETE /api/tST_Curs/DeletetSC_CurAsync
   * Axios sends JSON body via: apiClient.delete(url, { data: criteria })
   * Request: { pIsForSave: true, pCurCode, pXmlData: "", pMdltST_Cur: { …full row } }
   */
  async deleteCurrency(curCode, currencyRow, auditUser) {
    const code = Number(curCode)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const source = currencyRow || (await this.getCurrencyByCode(code))
    const model = toMdltST_Cur(source, {
      uName: username,
      machID: machId,
      curCode: code,
    })

    const criteria = buildCriteria({
      isForSave: true,
      curCode: code,
      model,
    })

    const { data } = await apiClient.delete(API_ENDPOINTS.TST_CURS.DELETE, { data: criteria })
    return data
  },
}

export { emptyCurrency, normalizeCurrency }
