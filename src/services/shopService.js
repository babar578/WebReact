import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { extractApiList } from '../utils/apiList'
import { emptyShop, normalizeShop, toMdItST_Shops } from '../models/ShopModel'

/**
 * Shop CRUD service — maps to tST_ShopsController endpoints.
 *
 * API integration:
 *   LIST        → GET  /api/tST_Shops/GettST_ShopsAsync
 *   GET BY CODE → POST /api/tST_Shops/GettST_ShopsByCodeAsync
 *   SAVE        → POST /api/tST_Shops/SaveUpdatetST_ShopsAsync  (pIsForSave: true,  pShopCode: 0)
 *   UPDATE      → POST /api/tST_Shops/SaveUpdatetST_ShopsAsync  (pIsForSave: false, pShopCode: shopCode)
 *   DELETE      → POST /api/tST_Shops/DeletetST_ShopsAsync
 *
 * Request envelope:
 *   { pIsForSave, pShopCode, pXmlData: "", pMdItST_Shops: { shopCode, shopName, … camelCase } }
 */

const getMachId = () => {
  if (typeof window !== 'undefined' && window.location?.hostname) {
    return `WEB-${window.location.hostname}`
  }
  return 'WEB'
}

/** Build criteria wrapper expected by tST_ShopsController */
function buildCriteria({ isForSave, shopCode, model }) {
  return {
    pIsForSave: Boolean(isForSave),
    pShopCode: Number(shopCode) || 0,
    pXmlData: '',
    pMdItST_Shops: model,
  }
}

export const shopService = {
  /** GET /api/tST_Shops/GettST_ShopsAsync — shop grid */
  async getShops() {
    const { data } = await apiClient.get(API_ENDPOINTS.TST_SHOPS.LIST)
    return extractApiList(data).map(normalizeShop)
  },

  /**
   * POST /api/tST_Shops/GettST_ShopsByCodeAsync
   * Request: { pIsForSave: true, pShopCode, pXmlData: "", pMdItST_Shops: { …empty model } }
   */
  async getShopByCode(shopCode) {
    const code = Number(shopCode)
    if (!code) throw new Error('Shop code is required')

    try {
      const { data } = await apiClient.post(
        API_ENDPOINTS.TST_SHOPS.GET_BY_CODE,
        buildCriteria({ isForSave: true, shopCode: code, model: toMdItST_Shops(emptyShop()) })
      )
      if (data?.shopCode != null || data?.ShopCode != null) return normalizeShop(data)
    } catch {
      // GetByCode may fail — fall through to list lookup
    }

    const shops = await this.getShops()
    const match = shops.find((s) => Number(s.ShopCode) === code)
    if (!match) throw new Error('Shop not found')
    return match
  },

  /**
   * POST /api/tST_Shops/SaveUpdatetST_ShopsAsync
   * Create: pIsForSave true,  pShopCode 0
   * Update: pIsForSave false, pShopCode = existing shopCode
   */
  async saveShop(formData, { isForSave, auditUser } = {}) {
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()
    const now = new Date().toISOString()

    const model = isForSave
      ? toMdItST_Shops(formData, { uName: username, machID: machId, eTime: now })
      : toMdItST_Shops(formData, { uNameLM: username, machIDLM: machId, eTimeLM: now })

    const shopCode = isForSave ? 0 : model.shopCode

    const criteria = buildCriteria({
      isForSave,
      shopCode,
      model,
    })

    const { data } = await apiClient.post(API_ENDPOINTS.TST_SHOPS.SAVE_UPDATE, criteria)
    return data
  },

  create(formData, auditUser) {
    return this.saveShop({ ...emptyShop(), ...formData, ShopCode: 0 }, {
      isForSave: true,
      auditUser,
    })
  },

  update(formData, auditUser) {
    return this.saveShop(formData, { isForSave: false, auditUser })
  },

  /**
   * POST /api/tST_Shops/DeletetST_ShopsAsync
   * Request: { pIsForSave: true, pShopCode, pXmlData: "", pMdItST_Shops: { shopCode, … } }
   */
  async deleteShop(shopCode, shopRow, auditUser) {
    const code = Number(shopCode)
    const username = auditUser?.uName || auditUser?.UName || ''
    const machId = getMachId()

    const source = shopRow || (await this.getShopByCode(code))
    const model = toMdItST_Shops(source, {
      uName: username,
      machID: machId,
      shopCode: code,
    })

    const criteria = buildCriteria({
      isForSave: true,
      shopCode: code,
      model,
    })

    const { data } = await apiClient.post(API_ENDPOINTS.TST_SHOPS.DELETE, criteria)
    return data
  },
}

export { emptyShop, normalizeShop }
