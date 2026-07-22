/**
 * API endpoint paths aligned with bmSmartX.GUI controllers.
 * Controller routes use [Route("api/[controller]")] — e.g. tSC_U → /api/tSC_U/...
 */

export const API_ENDPOINTS = {
  // Common controller — alternative login (returns session without JWT)
  COMMON: {
    LOGIN: '/Common/GetUserLoginAsync',
  },

  // Financial year controller — FY dropdown on login
  TCG_FYS: {
    LIST: '/tCG_FYs/GettCG_FYsAsync',
  },

  // Security user controller — primary auth + user CRUD
  TSC_U: {
    LIST: '/tSC_U/GetTSC_UAsync',
    GET_BY_CODE: '/tSC_U/GetTSC_UByCodeAsync',
    LOGIN: '/tSC_U/GetTSC_ULoginAsync',
    SAVE_UPDATE: '/tSC_U/SaveUpdateTSC_UAsync',
    UPDATE_PASSWORD: '/tSC_U/UpdateTSC_UPasswordAsync',
  },

  // Menu rights user — dynamic sidebar navigation
  TSC_MRU: {
    LIST: '/tSC_MRU/GettSC_MRUAsync',
  },

  // Setup currency controller — Currency Setup module (reference CRUD)
  TST_CURS: {
    LIST: '/tST_Curs/GettST_CurAsync',
    GET_BY_CODE: '/tST_Curs/GettST_CurByCodeAsync',
    SAVE_UPDATE: '/tST_Curs/SaveUpdatetST_CurAsync',
    DELETE: '/tST_Curs/DeletetSC_CurAsync',
  },

  // Setup department controller — Department Setup module
  TST_DEPTS: {
    LIST: '/tST_Depts/GettST_DeptAsync',
    GET_BY_CODE: '/tST_Depts/GettST_DeptByCodeAsync',
    SAVE_UPDATE: '/tST_Depts/SaveUpdatetST_DeptAsync',
    DELETE: '/tST_Depts/DeletetST_DeptAsync',
  },

  // Setup employee controller — Employee Setup module
  TST_EMPS: {
    LIST: '/tST_Emps/GettST_EmpAsync',
    GET_BY_CODE: '/tST_Emps/GettST_EmpByCodeAsync',
    SAVE_UPDATE: '/tST_Emps/SaveUpdatetST_EmpAsync',
    DELETE: '/tST_Emps/DeletetST_EmpAsync',
  },

  // Inventory store controller — Store Setup module
  TSC_STORES: {
    LIST: '/tSC_Stores/GettSC_IMStoreAsync',
    GET_BY_CODE: '/tSC_Stores/GettSC_IMStoreByCodeAsync',
    SAVE_UPDATE: '/tSC_Stores/SaveUpdatetSC_IMStoreAsync',
    DELETE: '/tSC_Stores/DeletetSC_IMStoreAsync',
  },

  // Inventory unit controller — Unit Setup module
  TSC_UNITS: {
    LIST: '/tSC_Units/GettSC_IMUnitAsync',
    GET_BY_CODE: '/tSC_Units/GettSC_IMUnitByCodeAsync',
    SAVE_UPDATE: '/tSC_Units/SaveUpdateTSC_IMUnitAsync',
    /** Alternate save — swap SAVE_UPDATE to this key if backend requires it */
    SAVE_UPDATE_ALT: '/tSC_Units/SaveUpdatetSC_IMUnitAsyncII',
    DELETE: '/tSC_Units/DeleteTSC_IMUnitAsync',
  },

  // Inventory type controller — Type Setup module
  TSC_TYPES: {
    LIST: '/tSC_Types/GettSC_IMTypeAsync',
    GET_BY_CODE: '/tSC_Types/GettSC_IMTypeByCodeAsync',
    SAVE_UPDATE: '/tSC_Types/SaveUpdatetSC_IMTypeAsync',
    DELETE: '/tSC_Types/DeletetSC_IMTypeAsync',
  },

  // Inventory group controller — Group Setup module
  TSC_GROUP: {
    LIST: '/tSC_Group/GettSC_IMGroupAsync',
    GET_BY_CODE: '/tSC_Group/GettSC_IMGroupByCodeAsync',
    SAVE_UPDATE: '/tSC_Group/SaveUpdatetSC_IMGroupAsync',
    DELETE: '/tSC_Group/DeletettSC_IMGroupAsync',
  },

  // Inventory grade controller — Grade Setup module
  TSTI_IMGRADES: {
    LIST: '/tSTI_IMGrades/GettSTI_IMGradesAsync',
    GET_BY_CODE: '/tSTI_IMGrades/GettSTI_IMGradeByCodeAsync',
    SAVE_UPDATE: '/tSTI_IMGrades/SaveUpdatetSTI_IMGradesAsync',
    DELETE: '/tSTI_IMGrades/DeletetSTI_IMGradesAsync',
  },

  // Tax controller — Tax Setup module
  TSTI_TAXES: {
    LIST: '/tSTI_Taxes/GettSTI_TaxesAsync',
    GET_BY_CODE: '/tSTI_Taxes/GettSTI_TaxesByCodeAsync',
    SAVE_UPDATE: '/tSTI_Taxes/SaveUpdatetSTI_TaxesAsync',
    /** Reserved for future delete endpoint */
    DELETE: null,
  },

  // Shop controller — Shop Setup module
  TST_SHOPS: {
    LIST: '/tST_Shops/GettST_ShopsAsync',
    GET_BY_CODE: '/tST_Shops/GettST_ShopsByCodeAsync',
    SAVE_UPDATE: '/tST_Shops/SaveUpdatetST_ShopsAsync',
    DELETE: '/tST_Shops/DeletetST_ShopsAsync',
  },

  // Shop parameters controller — generic Area/Zone/Territory/Distribution/Division/Channel/Sub Channel
  TST_PRMS: {
    LIST: '/tST_Prms/GettST_PrmsAsync',
    GET_BY_CODE: '/tST_Prms/GettST_PrmsByCodeAsync',
    SAVE_UPDATE: '/tST_Prms/SaveUpdatetST_PrmsAsync',
    DELETE: '/tST_Prms/DeletetST_PrmsAsync',
  },

  // Chart of Account — Level 1
  TSTG_GLCL1: {
    LIST: '/tSTG_GLCL1/GettSTG_GLCL1Async',
    GET_BY_CODE: '/tSTG_GLCL1/GettSTG_GLCL1ByCodeAsync',
    SAVE_UPDATE: '/tSTG_GLCL1/SaveUpdatetSTG_GLCL1Async',
    DELETE: '/tSTG_GLCL1/DeletetSG_GLCL1Async',
  },

  // Chart of Account — Level 2
  TSTG_GLCL2: {
    LIST: '/tSTG_GLCL2/GettSTG_GLCL2Async',
    GET_BY_CODE: '/tSTG_GLCL2/GettSTG_GLCL2ByCodeAsync',
    SAVE_UPDATE: '/tSTG_GLCL2/SaveUpdatetSTG_GLCL2Async',
    DELETE: '/tSTG_GLCL2/DeletetSG_GLCL2Async',
  },

  // Chart of Account — Level 3
  TSTG_GLCL3: {
    LIST: '/tSTG_GLCL3/GettSTG_GLCL3Async',
    GET_BY_CODE: '/tSTG_GLCL3/GettSTG_GLCL3ByCodeAsync',
    SAVE_UPDATE: '/tSTG_GLCL3/SaveUpdatetSTG_GLCL3Async',
    DELETE: '/tSTG_GLCL3/DeletetSG_GLCL3Async',
  },

  // Chart of Account — Level 4
  TSTG_GLCL4: {
    LIST: '/tSTG_GLCL4/GettSTG_GLCL4Async',
    GET_BY_CODE: '/tSTG_GLCL4/GettSTG_GLCL4ByCodeAsync',
    SAVE_UPDATE: '/tSTG_GLCL4/SaveUpdatetSTG_GLCL4Async',
    DELETE: '/tSTG_GLCL4/DeletetSG_GLCL4Async',
  },

  /** Auto-abbreviation helpers (local segment only — compose with parent on save) */
  TSTI_GLCL_MAS: {
    GLCL2: '/tSTI_GLCL2_MAs/GettSTI_GLCL2_MAAsync',
    GLCL3: '/tSTI_GLCL2_MAs/GettSTI_GLCL3_MAAsync',
    GLCL4: '/tSTI_GLCL2_MAs/GettSTI_GLCL4_MAAsync',
  },

  /** Item rates on CUSTOMER / VENDOR Level-4 accounts */
  TSTG_GLCL4_ITEM_RATE: {
    LIST: '/tSTG_GLCL4ItemRate/GettSTG_GLCL4ItemRateAsync',
    LIST_BY_GLCL4: '/tSTG_GLCL4ItemRate/GettSTG_GLCL4ItemRateAsyncByGLCL4Code',
    GET_BY_CODE: '/tSTG_GLCL4ItemRate/GettSTG_GLCL4ByITemRateCodeAsync',
    SAVE_UPDATE: '/tSTG_GLCL4ItemRate/SaveUpdatetSTG_GLCL4ItemRateAsync',
    DELETE: '/tSTG_GLCL4ItemRate/DeletetSG_GLCL4ItemRateAsync',
  },

  // Item Classification — Level 1
  TSC_IMCL1: {
    LIST: '/tSC_IMCL1/GettSC_IMCL1Async',
    GET_BY_CODE: '/tSC_IMCL1/GettSC_IMCL1ByCodeAsync',
    SAVE_UPDATE: '/tSC_IMCL1/SaveUpdatetSC_IMCL1Async',
    DELETE: '/tSC_IMCL1/DeletetSC_IMCL1Async',
  },

  // Item Classification — Level 2
  TSC_IMCL2: {
    LIST: '/tSC_IMCL2/GettSC_IMCL2Async',
    GET_BY_CODE: '/tSC_IMCL2/GettSC_IMCL2ByCodeAsync',
    SAVE_UPDATE: '/tSC_IMCL2/SaveUpdatetSC_IMCL2Async',
    DELETE: '/tSC_IMCL2/DeletetSC_IMCL2Async',
  },

  // Item Classification — Level 3
  TSC_IMCL3: {
    LIST: '/tSC_IMCL3/GettSC_IMCL3Async',
    GET_BY_CODE: '/tSC_IMCL3/GettSC_IMCL3ByCodeAsync',
    SAVE_UPDATE: '/tSC_IMCL3/SaveUpdatetSC_IMCL3Async',
    DELETE: '/tSC_IMCL3/DeletetSC_IMCL3Async',
  },

  // General Ledger voucher — Journal Voucher (AJV) module
  TSTG_VR: {
    LIST_HEADERS: '/tSTG_Vr/GettSTGVrSHAsync',
    LIST_DETAILS: '/tSTG_Vr/GettSTGVrSAsync',
    SAVE_UPDATE: '/tSTG_Vr/SaveUpdatetSTG_VrMAsync',
  },

  // Inventory Store documents — tSTI_IDs (OBN | MIN | STS | GRT)
  TSTI_IDS: {
    LIST_HEADERS: '/tSTI_IDs/GettSTI_IDHAsync',
    LIST_DETAILS: '/tSTI_IDs/GettSTI_IDAsync',
    SAVE_UPDATE: '/tSTI_IDs/SaveUpdatetSTI_IDAsync',
    LOCK: '/tSTI_IDs/SaveUpdatetSTI_IDLkUlk',
    PRINT_COUNTER: '/tSTI_IDs/SaveUpdatetSTI_ID_U_PrnCntr',
  },

  // Mobile Sales Order — tTI_SOController (SOM)
  TTI_SO: {
    /** GET — flat header + detail rows (primary list/detail source) */
    LIST_DETAILS: '/tTI_SO/GettTI_SOAsync',
    /** POST — header seed / next number by TTCode */
    LIST_HEADERS: '/tTI_SO/GettTI_SOHAsync',
    SAVE_UPDATE: '/tTI_SO/SaveUpdatetTI_SOAsync',
    LOCK: '/tTI_SO/SaveUpdatetTI_SOLkUlk',
    POST: '/tTI_SO/SaveUpdatetTI_SO_Post',
    UNPOST: '/tTI_SO/SaveUpdatetTI_SO_UNPost',
    PRINT_COUNTER: '/tTI_SO/SaveUpdatetTI_SOVr_U_PrnCntr',
  },

  /**
   * Gift Pass — reserved endpoints (no controller yet).
   * Service uses local persistence until backend /tTI_GP is available.
   */
  TTI_GP: {
    LIST: '/tTI_GP/GettTI_GPAsync',
    GET_BY_CODE: '/tTI_GP/GettTI_GPByCodeAsync',
    SAVE_UPDATE: '/tTI_GP/SaveUpdatetTI_GPAsync',
    PRINT_COUNTER: '/tTI_GP/SaveUpdatetTI_GP_U_PrnCntr',
  },

  // Purchase — tSTG_SPController (PCH / PRT)
  TSTG_SP: {
    /** GET — header + detail flat list (primary detail source per API spec) */
    LIST_DETAILS: '/tSTG_SP/GettTI_SPAsync',
    /** POST — shop-scoped detail fallback */
    LIST_DETAILS_SHOP: '/tSTG_SP/GettTI_SPSSAsync',
    LIST_HEADERS: '/tSTG_SP/GettTI_SPHAsync',
    SAVE_UPDATE: '/tSTG_SP/SaveUpdatetTI_SPAsync',
    LOCK: '/tSTG_SP/SaveUpdatetTI_SPLkUlk',
    POST: '/tSTG_SP/SaveUpdatetTI_SP_Post',
    UNPOST: '/tSTG_SP/SaveUpdatetTI_SP_UNPost',
    PRINT_COUNTER: '/tSTG_SP/SaveUpdatetTI_SPVr_U_PrnCntr',
    SHOP_SYNC_GET: '/tSTG_SP/GetUploadGetShopAsync',
    SHOP_SYNC_SAVE_HO: '/tSTG_SP/SaveSyncUploadSaveHOAsync',
    SHOP_SYNC_UPDATE_SHOP: '/tSTG_SP/SaveSyncUploadUpdateShopAsync',
  },

  // Transaction types lookup
  TST_TTS: {
    LIST: '/tST_TTs/GettST_TTsAsync',
  },

  // Item Classification — Level 4 (Items)
  TSC_IMCL4: {
    LIST: '/tSC_IMCL4/GettSC_IMCL4Async',
    GET_BY_CODE: '/tSC_IMCL4/GettSC_IMCL4ByCodeAsync',
    SAVE_UPDATE: '/tSC_IMCL4/SaveUpdatetSC_IMCL4Async',
    DELETE: '/tSC_IMCL4/DeletetSC_IMCL4Async',
    /** Reserved for future item picker UI */
    PICKER: '/tSC_IMCL4/GettSC_IMCL4_SX_Picker_Async',
  },

  // Accounts reporting — ComReportController
  COM_REPORT: {
    ACCOUNT_LEDGER: '/ComReport/GetAccountLedgerRptAsync',
    ACCOUNT_TRIAL_BAL: '/ComReport/GetAccountTrailBalRptAsync',
    ITEM_LEDGER: '/ComReport/GetItemsLedgerRptAsync',
    ITEM_TRIAL: '/ComReport/GetItemsTrailRptAsync',
    ITEM_TRIAL_REF_DATE: '/ComReport/GetItemsTrailRefDateRptAsync',
  },
}

/** localStorage keys for persisted auth data */
export const STORAGE_KEYS = {
  TOKEN: 'webreact_auth_token',
  USER: 'webreact_auth_user',
  /** Selected financial year at login — required for year-scoped API calls */
  FINANCIAL_YEAR: 'webreact_financial_year',
  /** Cached menu tree for the logged-in user — avoids refetch on refresh */
  MENU_TREE: 'webreact_menu_tree',
}
