/**
 * IMCL4 model — Item Classification Level 4 / Items (tSC_IMCL4Controller).
 *
 * Cascading parents: IMCL1 → IMCL2 → IMCL3 (dropdowns filter by parent selection).
 * Lookup fields store codes with paired name fields for display.
 * StoreCode maps to shopCode in API (Store / Shop lookup).
 */

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

export function emptyImcl4() {
  return {
    IMCL1Code: 0,
    IMCL1Name: '',
    IMCL2Code: 0,
    IMCL2Name: '',
    IMCL3Code: 0,
    IMCL3Name: '',
    IMCL4Code: 0,
    IMCL4Name: '',
    GroupCode: 0,
    GroupName: '',
    UnitCode: 0,
    UnitName: '',
    StoreCode: 0,
    StoreName: '',
    IsSrNoRequired: true,
    TaxCodeGST_SLE: 0,
    TaxNameGST_SLE: '',
    TaxCodeGST_PCH: 0,
    TaxNameGST_PCH: '',
    PriceSales: 0,
    PricePurchase: 0,
    DiscPer: 0,
    IsForEcom: true,
    TypeCode: 0,
    TypeName: '',
    ImgPath: '',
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

export function normalizeImcl4(row) {
  if (!row) return emptyImcl4()

  return {
    IMCL1Code: row.IMCL1Code ?? row.imcL1Code ?? 0,
    IMCL1Name: row.IMCL1Name || row.imcL1Name || '',
    IMCL2Code: row.IMCL2Code ?? row.imcL2Code ?? 0,
    IMCL2Name: row.IMCL2Name || row.imcL2Name || '',
    IMCL3Code: row.IMCL3Code ?? row.imcL3Code ?? 0,
    IMCL3Name: row.IMCL3Name || row.imcL3Name || '',
    IMCL4Code: row.IMCL4Code ?? row.imcL4Code ?? 0,
    IMCL4Name: row.IMCL4Name || row.imcL4Name || '',
    GroupCode: row.GroupCode ?? row.groupCode ?? 0,
    GroupName: row.GroupName || row.groupName || '',
    UnitCode: row.UnitCode ?? row.unitCode ?? 0,
    UnitName: row.UnitName || row.unitName || '',
    StoreCode: row.StoreCode ?? row.storeCode ?? row.ShopCode ?? row.shopCode ?? 0,
    StoreName: row.StoreName || row.storeName || row.ShopName || row.shopName || '',
    IsSrNoRequired: row.IsSrNoRequired ?? row.isSrNoRequired ?? true,
    TaxCodeGST_SLE: row.TaxCodeGST_SLE ?? row.taxCodeGST_SLE ?? 0,
    TaxNameGST_SLE: row.TaxNameGST_SLE || row.taxNameGST_SLE || '',
    TaxCodeGST_PCH: row.TaxCodeGST_PCH ?? row.taxCodeGST_PCH ?? 0,
    TaxNameGST_PCH: row.TaxNameGST_PCH || row.taxNameGST_PCH || '',
    PriceSales: row.PriceSales ?? row.priceSales ?? 0,
    PricePurchase: row.PricePurchase ?? row.pricePurchase ?? 0,
    DiscPer: row.DiscPer ?? row.discPer ?? 0,
    IsForEcom: row.IsForEcom ?? row.isForEcom ?? true,
    TypeCode: row.TypeCode ?? row.typeCode ?? 0,
    TypeName: row.TypeName || row.typeName || '',
    ImgPath: row.ImgPath || row.imgPath || '',
    IsActive: row.IsActive ?? row.isActive ?? true,
    IsLocked: row.IsLocked ?? row.isLocked ?? false,
    UName: row.UName || row.uName || '',
    MachID: row.MachID || row.machID || '',
    ETime: row.ETime ?? row.eTime ?? null,
    UNameLM: row.UNameLM || row.uNameLM || '',
    MachIDLM: row.MachIDLM || row.machIDLM || '',
    ETimeLM: row.ETimeLM ?? row.eTimeLM ?? null,
    UID: row.UID || row.uid || EMPTY_GUID,
  }
}

export function toMdl_tSTI_IMIMCL4s(formData, audit = {}) {
  return {
    imcL1Code: Number(formData.IMCL1Code ?? formData.imcL1Code) || 0,
    imcL2Code: Number(formData.IMCL2Code ?? formData.imcL2Code) || 0,
    imcL4Code: Number(formData.IMCL4Code ?? formData.imcL4Code ?? audit.imcL4Code) || 0,
    imcL4Name: (formData.IMCL4Name ?? formData.imcL4Name ?? '').trim(),
    imcL3Code: Number(formData.IMCL3Code ?? formData.imcL3Code) || 0,
    groupCode: Number(formData.GroupCode ?? formData.groupCode) || 0,
    groupName: (formData.GroupName ?? formData.groupName ?? '').trim(),
    unitCode: Number(formData.UnitCode ?? formData.unitCode) || 0,
    unitName: (formData.UnitName ?? formData.unitName ?? '').trim(),
    shopCode: Number(formData.StoreCode ?? formData.storeCode ?? formData.ShopCode) || 0,
    shopName: (formData.StoreName ?? formData.storeName ?? formData.ShopName ?? '').trim(),
    isSrNoRequired: Boolean(formData.IsSrNoRequired ?? formData.isSrNoRequired ?? true),
    taxCodeGST_SLE: Number(formData.TaxCodeGST_SLE ?? formData.taxCodeGST_SLE) || 0,
    taxNameGST_SLE: (formData.TaxNameGST_SLE ?? formData.taxNameGST_SLE ?? '').trim(),
    taxCodeGST_PCH: Number(formData.TaxCodeGST_PCH ?? formData.taxCodeGST_PCH) || 0,
    taxNameGST_PCH: (formData.TaxNameGST_PCH ?? formData.taxNameGST_PCH ?? '').trim(),
    priceSales: Number(formData.PriceSales ?? formData.priceSales) || 0,
    pricePurchase: Number(formData.PricePurchase ?? formData.pricePurchase) || 0,
    discPer: Number(formData.DiscPer ?? formData.discPer) || 0,
    isForEcom: Boolean(formData.IsForEcom ?? formData.isForEcom ?? true),
    typeCode: Number(formData.TypeCode ?? formData.typeCode) || 0,
    typeName: (formData.TypeName ?? formData.typeName ?? '').trim(),
    imgPath: (formData.ImgPath ?? formData.imgPath ?? '').trim(),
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
