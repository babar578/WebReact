import { shopService } from './shopService'

/**
 * Shop / Store lookup — reusable dropdown options for IMCL4 Store Code and shop hierarchy.
 */
export const shopLookupService = {
  /** Map normalized shop rows to Store Code dropdown options (no API call). */
  toOptions(shops = [], { excludeShopCode } = {}) {
    const exclude = Number(excludeShopCode) || 0

    return shops
      .filter((shop) => {
        const code = Number(shop.ShopCode) || 0
        const active = shop.IsActive ?? shop.isActive ?? true
        return code > 0 && code !== exclude && active !== false
      })
      .map((shop) => ({
        code: Number(shop.ShopCode) || 0,
        name: shop.ShopName || '',
        label: shop.ShopName || String(shop.ShopCode),
      }))
      .sort((a, b) => a.label.localeCompare(b.label))
  },

  /**
   * Active shops for Store Code dropdown (IMCL4).
   * @param {{ excludeShopCode?: number }} [options]
   */
  async getStoreOptions({ excludeShopCode } = {}) {
    const shops = await shopService.getShops()
    return this.toOptions(shops, { excludeShopCode })
  },

  /** @deprecated Use getStoreOptions — kept for shop parent dropdown */
  getParentShopOptions(options) {
    return this.getStoreOptions(options)
  },

  resolveParentShopName(mShopCode, shops) {
    const code = Number(mShopCode) || 0
    if (!code) return ''
    const parent = shops.find((s) => Number(s.ShopCode) === code)
    return parent?.ShopName || ''
  },
}
