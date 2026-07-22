import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { emptyTax, normalizeTax, toMdltSTI_Taxes } from '../models/TaxModel'

/**
 * Tax CRUD service — maps to tSTI_TaxesController endpoints.
 *
 * API integration:
 *   LIST        → GET  /api/tSTI_Taxes/GettSTI_TaxesAsync
 *   GET BY CODE → POST /api/tSTI_Taxes/GettSTI_TaxesByCodeAsync
 *   SAVE        → POST /api/tSTI_Taxes/SaveUpdatetSTI_TaxesAsync  (pIsForSave: true,  pTaxCode: 0)
 *   UPDATE      → POST /api/tSTI_Taxes/SaveUpdatetSTI_TaxesAsync  (pIsForSave: false, pTaxCode: taxCode)
 *   DELETE      → (not yet available — deleteTax is a placeholder for future API)
 *
 * Request envelope:
 *   { pIsForSave, pTaxCode, pMdltSTI_Taxes: { taxCode, taxName, … camelCase } }
 */

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

/** Build criteria wrapper expected by tSTI_TaxesController */
function buildCriteria({ isForSave, taxCode, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pTaxCode: Number(taxCode) || 0,
    pXmlData: '',
    pMdltSTI_Taxes: model,
  }
}

export const taxService = {
  /** GET /api/tSTI_Taxes/GettSTI_TaxesAsync — tax grid */
  async getTaxes() {
    const { data } = await apiClient.get(API_ENDPOINTS.TSTI_TAXES.LIST)
    const rows = Array.isArray(data) ? data : []
    return rows.map(normalizeTax)
  },

  /**
   * POST /api/tSTI_Taxes/GettSTI_TaxesByCodeAsync
   * Request: { pIsForSave: true, pTaxCode, pMdltSTI_Taxes: { …empty model } }
   */
  async getTaxByCode(taxCode) {
    const code = Number(taxCode)
    if (!code) throw new Error('Tax code is required')

    try {
      const { data } = await apiClient.post(
        API_ENDPOINTS.TSTI_TAXES.GET_BY_CODE,
        buildCriteria({ isForSave: true, taxCode: code, model: toMdltSTI_Taxes(emptyTax()) })
      )
      if (data?.taxCode != null || data?.TaxCode != null) return normalizeTax(data)
    } catch {
      // GetByCode may fail — fall through to list lookup
    }

    const taxes = await this.getTaxes()
    const match = taxes.find((t) => Number(t.TaxCode) === code)
    if (!match) throw new Error('Tax not found')
    return match
  },

  /**
   * POST /api/tSTI_Taxes/SaveUpdatetSTI_TaxesAsync
   * Create: pIsForSave true,  pTaxCode 0
   * Update: pIsForSave false, pTaxCode = existing taxCode
   */
  async saveTax(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()

    const model = isForSave
      ? toMdltSTI_Taxes(formData, { uName: username, machID: machId, eTime: now })
      : toMdltSTI_Taxes(formData, { uNameLM: username, machIDLM: machId, eTimeLM: now })

    const taxCode = isForSave ? 0 : model.taxCode

    const criteria = buildCriteria({
      isForSave,
      taxCode,
      model,
    })

    const { data } = await apiClient.post(API_ENDPOINTS.TSTI_TAXES.SAVE_UPDATE, criteria)
    return data
  },

  create(formData, auditUser) {
    return this.saveTax({ ...emptyTax(), ...formData, TaxCode: 0 }, {
      isForSave: true,
      auditUser,
    })
  },

  update(formData, auditUser) {
    return this.saveTax(formData, { isForSave: false, auditUser })
  },

  /**
   * Placeholder for future Delete API — wire to API_ENDPOINTS.TSTI_TAXES.DELETE when available.
   * @throws {Error} Always throws until delete endpoint is implemented.
   */
  async deleteTax() {
    throw new Error('Delete tax is not yet supported by the API')
  },
}

export { emptyTax, normalizeTax }
