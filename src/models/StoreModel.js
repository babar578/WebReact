/**
 * Store model — mirrors MdItSTI_IMStore from bmSmartX inventory setups (tSC_StoresController).
 *
 * UI/form state uses PascalCase (StoreCode, StoreName, …).
 * API requests use camelCase (storeCode, storeName, …) per tSC_StoresController contract.
 */

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

/** Default empty store — StoreCode 0 signals new record to SaveUpdatetSC_IMStoreAsync */
export function emptyStore() {
  return {
    StoreCode: 0,
    StoreName: '',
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

/** Normalize API response (camelCase or PascalCase) to PascalCase form fields */
export function normalizeStore(store) {
  if (!store) return emptyStore()

  return {
    StoreCode: store.StoreCode ?? store.storeCode ?? 0,
    StoreName: store.StoreName || store.storeName || '',
    IsActive: store.IsActive ?? store.isActive ?? true,
    IsLocked: store.IsLocked ?? store.isLocked ?? false,
    UName: store.UName || store.uName || '',
    MachID: store.MachID || store.machID || '',
    ETime: store.ETime ?? store.eTime ?? null,
    UNameLM: store.UNameLM || store.uNameLM || '',
    MachIDLM: store.MachIDLM || store.machIDLM || '',
    ETimeLM: store.ETimeLM ?? store.eTimeLM ?? null,
    UID: store.UID || store.uid || EMPTY_GUID,
  }
}

/**
 * Build pMdItSTI_IMStore body for SaveUpdatetSC_IMStoreAsync / DeletetSC_IMStoreAsync.
 * Property names must be camelCase to match the API contract.
 */
export function toMdItSTI_IMStore(formData, audit = {}) {
  return {
    storeCode: Number(formData.StoreCode ?? formData.storeCode ?? audit.storeCode) || 0,
    storeName: (formData.StoreName ?? formData.storeName ?? '').trim(),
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
