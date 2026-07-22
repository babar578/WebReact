/**
 * Shop model — mirrors MdItST_Shops from bmSmartX setups.
 *
 * UI/form state uses PascalCase (ShopCode, ShopName, GLCL4Code, …).
 * API requests use camelCase (shopCode, shopName, glcL4Code, …) per tST_ShopsController.
 */

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

/** Default empty shop — ShopCode 0 signals new record to SaveUpdatetST_ShopsAsync */
export function emptyShop() {
  return {
    ShopCode: 0,
    ShopName: '',
    GLCL4Code: 0,
    GLCL4Name: '',
    MShopCode: 0,
    IsActive: true,
    IsLocked: false,
    UName: '',
    MachID: '',
    ETime: null,
    UNameLM: '',
    MachIDLM: '',
    ETimeLM: null,
    UID: EMPTY_GUID,
  }
}

function pickField(row, ...keys) {
  for (const key of keys) {
    if (row[key] != null && row[key] !== '') return row[key]
  }
  return undefined
}

/** Normalize API response (camelCase or PascalCase) to PascalCase form fields */
export function normalizeShop(shop) {
  if (!shop) return emptyShop()

  return {
    ShopCode: shop.ShopCode ?? shop.shopCode ?? 0,
    ShopName: shop.ShopName || shop.shopName || '',
    GLCL4Code: Number(pickField(shop, 'GLCL4Code', 'glcL4Code') ?? 0) || 0,
    GLCL4Name: pickField(shop, 'GLCL4Name', 'glcL4Name') || '',
    MShopCode: Number(pickField(shop, 'MShopCode', 'mShopCode') ?? 0) || 0,
    IsActive: shop.IsActive ?? shop.isActive ?? true,
    IsLocked: shop.IsLocked ?? shop.isLocked ?? false,
    UName: shop.UName || shop.uName || '',
    MachID: shop.MachID || shop.machID || '',
    ETime: shop.ETime ?? shop.eTime ?? null,
    UNameLM: shop.UNameLM || shop.uNameLM || '',
    MachIDLM: shop.MachIDLM || shop.machIDLM || '',
    ETimeLM: shop.ETimeLM ?? shop.eTimeLM ?? null,
    UID: shop.UID || shop.uid || EMPTY_GUID,
  }
}

/**
 * Build pMdItST_Shops body for SaveUpdatetST_ShopsAsync / DeletetST_ShopsAsync.
 * Property names must be camelCase to match the API contract.
 */
export function toMdItST_Shops(formData, audit = {}) {
  return {
    shopCode: Number(formData.ShopCode ?? formData.shopCode ?? audit.shopCode) || 0,
    shopName: (formData.ShopName ?? formData.shopName ?? '').trim(),
    glcL4Code: Number(formData.GLCL4Code ?? formData.glcL4Code) || 0,
    glcL4Name: formData.GLCL4Name ?? formData.glcL4Name ?? '',
    mShopCode: Number(formData.MShopCode ?? formData.mShopCode) || 0,
    isActive: Boolean(formData.IsActive ?? formData.isActive ?? true),
    isLocked: Boolean(formData.IsLocked ?? formData.isLocked ?? false),
    uName: audit.uName ?? formData.UName ?? formData.uName ?? '',
    machID: audit.machID ?? formData.MachID ?? formData.machID ?? '',
    eTime: audit.eTime ?? formData.ETime ?? formData.eTime ?? null,
    uNameLM: audit.uNameLM ?? formData.UNameLM ?? formData.uNameLM ?? '',
    machIDLM: audit.machIDLM ?? formData.MachIDLM ?? formData.machIDLM ?? '',
    eTimeLM: audit.eTimeLM ?? formData.ETimeLM ?? formData.eTimeLM ?? null,
    uid: formData.UID ?? formData.uid ?? EMPTY_GUID,
  }
}
