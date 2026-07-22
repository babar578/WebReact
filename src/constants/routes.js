/**
 * Central route path definitions.
 * Using constants prevents typos and makes refactors easier.
 */

import { resolveShopParameterMenuPath } from './shopParameterTypes'
import {
  resolveItemClassificationMenuByName,
  resolveItemClassificationMenuPath,
} from './itemClassificationTypes'
import { resolveVoucherMenuByName, resolveVoucherMenuPath } from './voucherTypes'
import { resolvePurchaseMenuByName, resolvePurchaseMenuPath } from './purchaseTypes'
import { resolveSaleMenuByName, resolveSaleMenuPath } from './saleMenuTypes'
import { getPurchaseRoutes } from './purchaseRegistry'
import { getSaleRoutes } from './saleRegistry'
import { getVoucherRoutes } from './voucherRegistry'
import { getReportRoutes } from './reportRegistry'
import { getInventoryReportRoutes } from './inventoryReportRegistry'
import { resolveReportMenuByName, resolveReportMenuPath } from './reportTypes'
import {
  resolveInventoryReportMenuByName,
  resolveInventoryReportMenuPath,
} from './inventoryReportTypes'
import {
  resolveInventoryStoreMenuByName,
  resolveInventoryStoreMenuPath,
} from './inventoryStoreTypes'
import { getInventoryStoreRoutes } from './inventoryStoreRegistry'
import { resolveMobileSoMenuByName, resolveMobileSoMenuPath } from './mobileSoTypes'
import { resolveCoaTypedMenuByName, resolveCoaTypedMenuPath } from './coaAccountTypes'

export const ROUTES = {
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  DASHBOARD_ACCOUNTS: '/dashboard/accounts',
  DASHBOARD_SALES: '/dashboard/sales',
  DASHBOARD_PURCHASE: '/dashboard/purchase',
  DASHBOARD_INVENTORY: '/dashboard/inventory',
  USERS: '/users',
  USER_CREATE: '/users/new',
  USER_EDIT: '/users/:username/edit',
  USER_DETAIL: '/users/:username',
  /** Currency Setup — mapped from menu murl /Setups/SetupCurrencies */
  CURRENCIES: '/setups/currency',
  CURRENCY_CREATE: '/setups/currency/new',
  CURRENCY_EDIT: '/setups/currency/edit/:id',
  CURRENCY_VIEW: '/setups/currency/view/:id',
  /** Department Setup — mapped from menu murl /Setups/SetupDepts */
  DEPARTMENTS: '/setups/departments',
  DEPARTMENT_CREATE: '/setups/departments/new',
  DEPARTMENT_EDIT: '/setups/departments/edit/:id',
  DEPARTMENT_VIEW: '/setups/departments/view/:id',
  /** Employee Setup — mapped from menu murl /Setups/SetupEmps */
  EMPLOYEES: '/setups/employees',
  EMPLOYEE_CREATE: '/setups/employees/new',
  EMPLOYEE_EDIT: '/setups/employees/edit/:id',
  EMPLOYEE_VIEW: '/setups/employees/view/:id',
  /** Inventory Store Setup — mapped from menu murl /Setups/SetupStores */
  STORES: '/setups/stores',
  STORE_CREATE: '/setups/stores/new',
  STORE_EDIT: '/setups/stores/edit/:id',
  STORE_VIEW: '/setups/stores/view/:id',
  /** Inventory Unit Setup — mapped from menu murl /Setups/SetupUnits */
  UNITS: '/setups/units',
  UNIT_CREATE: '/setups/units/new',
  UNIT_EDIT: '/setups/units/edit/:id',
  UNIT_VIEW: '/setups/units/view/:id',
  /** Inventory Type Setup — mapped from menu murl /Setups/SetupTypes */
  TYPES: '/setups/types',
  TYPE_CREATE: '/setups/types/new',
  TYPE_EDIT: '/setups/types/edit/:id',
  TYPE_VIEW: '/setups/types/view/:id',
  /** Inventory Group Setup — mapped from menu murl /Setups/SetupGroups */
  GROUPS: '/setups/groups',
  GROUP_CREATE: '/setups/groups/new',
  GROUP_EDIT: '/setups/groups/edit/:id',
  GROUP_VIEW: '/setups/groups/view/:id',
  /** Inventory Grade Setup — mapped from menu murl /Setups/SetupGrades */
  GRADES: '/setups/grades',
  GRADE_CREATE: '/setups/grades/new',
  GRADE_EDIT: '/setups/grades/edit/:id',
  GRADE_VIEW: '/setups/grades/view/:id',
  /** Tax Setup — mapped from menu murl /Setups/SetupTaxes */
  TAXES: '/setups/taxes',
  TAX_CREATE: '/setups/taxes/new',
  TAX_EDIT: '/setups/taxes/edit/:id',
  TAX_VIEW: '/setups/taxes/view/:id',
  /** Shop Setup — mapped from menu murl /Setups/SetupShops */
  SHOPS: '/setups/shops',
  SHOP_CREATE: '/setups/shops/new',
  SHOP_EDIT: '/setups/shops/edit/:id',
  SHOP_VIEW: '/setups/shops/view/:id',
  /**
   * Generic Shop Parameters — ONE module for Area, Zone, Territory, Distribution,
   * Division, Channel, Sub Channel. :paramSlug maps to prmType via shopParameterTypes.js
   */
  SHOP_PARAMETERS: '/shop-parameters/:paramSlug',
  SHOP_PARAMETER_CREATE: '/shop-parameters/:paramSlug/new',
  SHOP_PARAMETER_EDIT: '/shop-parameters/:paramSlug/edit/:id',
  SHOP_PARAMETER_VIEW: '/shop-parameters/:paramSlug/view/:id',
  /** Chart of Account — Level 1–4 */
  GLCL1: '/setups/coa/level-1',
  GLCL2: '/setups/coa/level-2',
  GLCL3: '/setups/coa/level-3',
  GLCL4: '/setups/coa/level-4',
  /**
   * Typed COA party screens (Supplier / Customer / Bank / Cash).
   * :accountSlug → suppliers | customers | banks | cash (GLCL3Type filter).
   * Accounts live on tSTG_GLCL4 under the selected GLCL3 category.
   */
  COA_TYPED: '/setups/coa/:accountSlug',
  COA_TYPED_ACCOUNTS: '/setups/coa/:accountSlug/:glcl3Code/accounts',
  COA_ITEM_RATES: '/setups/coa/accounts/:glcl4Code/item-rates',
  COA_SUPPLIERS: '/setups/coa/suppliers',
  COA_CUSTOMERS: '/setups/coa/customers',
  COA_BANKS: '/setups/coa/banks',
  COA_CASH: '/setups/coa/cash',
  /** Item Classification — Level 1–4 (Items) */
  IMCL1: '/item-classification/imcl1',
  IMCL1_CREATE: '/item-classification/imcl1/new',
  IMCL1_EDIT: '/item-classification/imcl1/edit/:id',
  IMCL1_VIEW: '/item-classification/imcl1/view/:id',
  IMCL2: '/item-classification/imcl2',
  IMCL2_CREATE: '/item-classification/imcl2/new',
  IMCL2_EDIT: '/item-classification/imcl2/edit/:id',
  IMCL2_VIEW: '/item-classification/imcl2/view/:id',
  IMCL3: '/item-classification/imcl3',
  IMCL3_CREATE: '/item-classification/imcl3/new',
  IMCL3_EDIT: '/item-classification/imcl3/edit/:id',
  IMCL3_VIEW: '/item-classification/imcl3/view/:id',
  IMCL4: '/item-classification/imcl4',
  IMCL4_CREATE: '/item-classification/imcl4/new',
  IMCL4_EDIT: '/item-classification/imcl4/edit/:id',
  IMCL4_VIEW: '/item-classification/imcl4/view/:id',
  /** Journal Voucher (AJV) — Accounts module */
  AJV: '/accounts/ajv',
  AJV_CREATE: '/accounts/ajv/new',
  AJV_EDIT: '/accounts/ajv/edit/:vrNo',
  /** @deprecated Legacy path — redirects to AJV_EDIT */
  AJV_EDIT_LEGACY: '/accounts/ajv/:vrNo/edit',
  /** Catch-all for menu URLs not yet implemented in React */
  MODULE: '/module/*',
  /** Purchase module — PCHCR / PCHCA / PRTCR / PRTCA */
  PURCHASE_HOME: '/purchase/PCHCR',
  PURCHASE: '/purchase/:pTranType',
  PURCHASE_CREATE: '/purchase/:pTranType/add',
  PURCHASE_CREATE_FROM_SOURCE: '/purchase/:pTranType/add/:pMastSpNo',
  PURCHASE_EDIT: '/purchase/:pTranType/edit/:spInvNo',
  PURCHASE_ADMIN: '/purchase/admin/:pTranType',
  /** Sale module — SLECR / SLECA / SRTCR / SRTCA */
  SALE_HOME: '/sale/SLECR',
  SALE: '/sale/:pTranType',
  SALE_CREATE: '/sale/:pTranType/add',
  SALE_CREATE_FROM_SOURCE: '/sale/:pTranType/add/:pMastSpNo',
  SALE_EDIT: '/sale/:pTranType/edit/:spInvNo',
  SALE_POS: '/sale/:pTranType/pos',
  /** Accounts reports — ComReport */
  ACCOUNT_LEDGER_REPORT: getReportRoutes('account-ledger').list,
  TRIAL_BALANCE_REPORT: getReportRoutes('trial-balance').list,
  /** Inventory reports — ComReport */
  ITEM_LEDGER_REPORT: getInventoryReportRoutes('item-ledger').list,
  ITEM_TRIAL_REPORT: getInventoryReportRoutes('item-trial').list,
  /** Inventory Store documents — OBN / MIN / STS / GRT */
  INVENTORY_STORE_HOME: '/inventory/OBN',
  INVENTORY_STORE: '/inventory/:pTranType',
  INVENTORY_STORE_CREATE: '/inventory/:pTranType/add',
  INVENTORY_STORE_CREATE_FROM_SOURCE: '/inventory/:pTranType/add/:pMastInvDocNo',
  INVENTORY_STORE_EDIT: '/inventory/:pTranType/edit/:invDocNo',
  /** Mobile Sales Order — SOM (from Mobile SFA app) */
  MOBILE_SO_HOME: '/mobile-so/SOM',
  MOBILE_SO: '/mobile-so/:pTranType',
  MOBILE_SO_DETAIL: '/mobile-so/:pTranType/view/:soNo',
  MOBILE_SO_GIFT_PASS_CREATE: '/mobile-so/:pTranType/view/:soNo/gift-pass/new',
  MOBILE_SO_GIFT_PASS_VIEW: '/mobile-so/:pTranType/view/:soNo/gift-pass/:gpNo',
}

/**
 * Maps legacy bmSmartX MVC menu URLs (murl) to React Router paths.
 * Add entries here when a module is built — unmapped URLs use MODULE placeholder.
 */
export const MENU_URL_MAP = {
  '/Index': '/dashboard',
  '/Dashboard': '/dashboard',
  '/Dashboard/Accounts': '/dashboard/accounts',
  '/Dashboard/Sales': '/dashboard/sales',
  '/Dashboard/Sale': '/dashboard/sales',
  '/Dashboard/Purchase': '/dashboard/purchase',
  '/Dashboard/Inventory': '/dashboard/inventory',
  /** Accounts module dashboard — DB menu murl */
  '/Accounts/AccountDashboard': '/dashboard/accounts',
  '/Accounts/AccountsDashboard': '/dashboard/accounts',
  '/Accounts/PgAccountDashboard': '/dashboard/accounts',
  '/StpAccount/AccountDashboard': '/dashboard/accounts',
  '/Purchase/PurchaseDashboard': '/dashboard/purchase',
  '/Purchase/PgPurchaseDashboard': '/dashboard/purchase',
  '/Sale/SaleDashboard': '/dashboard/sales',
  '/Sale/SalesDashboard': '/dashboard/sales',
  '/Sale/PgSaleDashboard': '/dashboard/sales',
  '/Inventory/InventoryDashboard': '/dashboard/inventory',
  '/Inventory/PgInventoryDashboard': '/dashboard/inventory',
  '/StpInventory/InventoryDashboard': '/dashboard/inventory',
  '/Setups/SetupUser': '/users',
  '/Setups/SetupCurrencies': '/setups/currency',
  '/Setups/SetupDepts': '/setups/departments',
  '/Setups/SetupDepartment': '/setups/departments',
  '/Setups/SetupDepartments': '/setups/departments',
  '/Setups/SetupEmps': '/setups/employees',
  '/Setups/SetupEmp': '/setups/employees',
  '/Setups/SetupEmployee': '/setups/employees',
  '/Setups/SetupEmployees': '/setups/employees',
  '/Setups/Employee': '/setups/employees',
  '/Setups/SetupStores': '/setups/stores',
  '/Setups/SetupStore': '/setups/stores',
  '/Setups/SetupIMStores': '/setups/stores',
  '/Setups/SetupIMStore': '/setups/stores',
  '/Setups/Stores': '/setups/stores',
  '/Setups/Store': '/setups/stores',
  '/Setups/SetupUnits': '/setups/units',
  '/Setups/SetupUnit': '/setups/units',
  '/Setups/SetupIMUnits': '/setups/units',
  '/Setups/SetupIMUnit': '/setups/units',
  '/Setups/Units': '/setups/units',
  '/Setups/Unit': '/setups/units',
  '/Setups/SetupTypes': '/setups/types',
  '/Setups/SetupType': '/setups/types',
  '/Setups/SetupIMTypes': '/setups/types',
  '/Setups/SetupIMType': '/setups/types',
  '/Setups/Types': '/setups/types',
  '/Setups/Type': '/setups/types',
  '/Setups/SetupGroups': '/setups/groups',
  '/Setups/SetupGroup': '/setups/groups',
  '/Setups/SetupIMGroups': '/setups/groups',
  '/Setups/SetupIMGroup': '/setups/groups',
  '/Setups/Groups': '/setups/groups',
  '/Setups/Group': '/setups/groups',
  '/Setups/SetupGrades': '/setups/grades',
  '/Setups/SetupGrade': '/setups/grades',
  '/Setups/SetupIMGrades': '/setups/grades',
  '/Setups/SetupIMGrade': '/setups/grades',
  '/Setups/Grades': '/setups/grades',
  '/Setups/Grade': '/setups/grades',
  '/Setups/SetupTaxes': '/setups/taxes',
  '/Setups/SetupTax': '/setups/taxes',
  '/Setups/Taxes': '/setups/taxes',
  '/Setups/Tax': '/setups/taxes',
  '/Setups/SetupShops': '/setups/shops',
  '/Setups/SetupShop': '/setups/shops',
  '/Setups/Shops': '/setups/shops',
  '/Setups/Shop': '/setups/shops',
  /** Shop Parameters — legacy menu URLs map to generic /shop-parameters/:paramSlug routes */
  '/Setups/SetupArea': '/shop-parameters/area',
  '/Setups/SetupAreas': '/shop-parameters/area',
  '/Setups/Area': '/shop-parameters/area',
  '/Setups/SetupZone': '/shop-parameters/zone',
  '/Setups/SetupZones': '/shop-parameters/zone',
  '/Setups/Zone': '/shop-parameters/zone',
  '/Setups/SetupTerritory': '/shop-parameters/territory',
  '/Setups/SetupTerritories': '/shop-parameters/territory',
  '/Setups/Territory': '/shop-parameters/territory',
  '/Setups/SetupDistribution': '/shop-parameters/distribution',
  '/Setups/SetupDistributions': '/shop-parameters/distribution',
  '/Setups/Distribution': '/shop-parameters/distribution',
  '/Setups/SetupDivision': '/shop-parameters/division',
  '/Setups/SetupDivisions': '/shop-parameters/division',
  '/Setups/Division': '/shop-parameters/division',
  '/Setups/SetupChannel': '/shop-parameters/channel',
  '/Setups/SetupChannels': '/shop-parameters/channel',
  '/Setups/Channel': '/shop-parameters/channel',
  '/Setups/SetupSubChannel': '/shop-parameters/sub-channel',
  '/Setups/SetupSubChannels': '/shop-parameters/sub-channel',
  '/Setups/SubChannel': '/shop-parameters/sub-channel',
  '/Setups/Sub Channel': '/shop-parameters/sub-channel',
  /** Database menu URLs — Shop Parameters via SetupPrms/{prmType} */
  '/Setups/SetupPrms/AREA': '/shop-parameters/area',
  '/Setups/SetupPrms/ZONE': '/shop-parameters/zone',
  '/Setups/SetupPrms/TERR': '/shop-parameters/territory',
  '/Setups/SetupPrms/DIST': '/shop-parameters/distribution',
  '/Setups/SetupPrms/DIVS': '/shop-parameters/division',
  '/Setups/SetupPrms/CHNL': '/shop-parameters/channel',
  '/Setups/SetupPrms/SCHN': '/shop-parameters/sub-channel',
  '/Setups/SetupGLCL1': '/setups/coa/level-1',
  '/Setups/SetupGLCL2': '/setups/coa/level-2',
  '/Setups/SetupGLCL3': '/setups/coa/level-3',
  '/Setups/SetupGLCL4': '/setups/coa/level-4',
  '/Setups/ChartOfAccountLevel1': '/setups/coa/level-1',
  '/Setups/ChartOfAccountLevel2': '/setups/coa/level-2',
  '/Setups/ChartOfAccountLevel3': '/setups/coa/level-3',
  '/Setups/ChartOfAccountLevel4': '/setups/coa/level-4',
  /** Database menu URLs — Chart Of Account (COA) */
  '/Setups/COA/COAL1': '/setups/coa/level-1',
  '/Setups/COA/COAL2': '/setups/coa/level-2',
  '/Setups/COA/COAL3': '/setups/coa/level-3',
  '/Setups/COA/COAL4': '/setups/coa/level-4',
  /** Typed party screens — GLCL3 filter + GLCL4 editor (not separate entities) */
  '/Setups/COA/Suppliers': '/setups/coa/suppliers',
  '/Setups/COA/Supplier': '/setups/coa/suppliers',
  '/Setups/COA/Vendors': '/setups/coa/suppliers',
  '/Setups/COA/Vendor': '/setups/coa/suppliers',
  '/Setups/SetupSuppliers': '/setups/coa/suppliers',
  '/Setups/COA/Customers': '/setups/coa/customers',
  '/Setups/COA/Customer': '/setups/coa/customers',
  '/Setups/SetupCustomers': '/setups/coa/customers',
  '/Setups/COA/Banks': '/setups/coa/banks',
  '/Setups/COA/Bank': '/setups/coa/banks',
  '/Setups/SetupBanks': '/setups/coa/banks',
  '/Setups/COA/Cash': '/setups/coa/cash',
  '/Setups/SetupCash': '/setups/coa/cash',
  /** Item Classification — legacy menu URLs (Item - Level 1–4) */
  '/Setups/SetupIMCL1': '/item-classification/imcl1',
  '/Setups/SetupIMCL2': '/item-classification/imcl2',
  '/Setups/SetupIMCL3': '/item-classification/imcl3',
  '/Setups/SetupIMCL4': '/item-classification/imcl4',
  '/Setups/IMCL1': '/item-classification/imcl1',
  '/Setups/IMCL2': '/item-classification/imcl2',
  '/Setups/IMCL3': '/item-classification/imcl3',
  '/Setups/IMCL4': '/item-classification/imcl4',
  '/Setups/ItemLevel1': '/item-classification/imcl1',
  '/Setups/ItemLevel2': '/item-classification/imcl2',
  '/Setups/ItemLevel3': '/item-classification/imcl3',
  '/Setups/ItemLevel4': '/item-classification/imcl4',
  '/Setups/ItemClassification/Level1': '/item-classification/imcl1',
  '/Setups/ItemClassification/Level2': '/item-classification/imcl2',
  '/Setups/ItemClassification/Level3': '/item-classification/imcl3',
  '/Setups/ItemClassification/Level4': '/item-classification/imcl4',
  '/Setups/ItemClassification/IMCL1': '/item-classification/imcl1',
  '/Setups/ItemClassification/IMCL2': '/item-classification/imcl2',
  '/Setups/ItemClassification/IMCL3': '/item-classification/imcl3',
  '/Setups/ItemClassification/IMCL4': '/item-classification/imcl4',
  /** Database menu URLs — Item Classification (parallel to COA / ICI) */
  '/Setups/ICI/ICIL1': '/item-classification/imcl1',
  '/Setups/ICI/ICIL2': '/item-classification/imcl2',
  '/Setups/ICI/ICIL3': '/item-classification/imcl3',
  '/Setups/ICI/ICIL4': '/item-classification/imcl4',
  '/Setups/IM/IMCL1': '/item-classification/imcl1',
  '/Setups/IM/IMCL2': '/item-classification/imcl2',
  '/Setups/IM/IMCL3': '/item-classification/imcl3',
  '/Setups/IM/IMCL4': '/item-classification/imcl4',
  '/Setups/SetupIMIMCL1': '/item-classification/imcl1',
  '/Setups/SetupIMIMCL2': '/item-classification/imcl2',
  '/Setups/SetupIMIMCL3': '/item-classification/imcl3',
  '/Setups/SetupIMIMCL4': '/item-classification/imcl4',
  /** Journal Voucher (AJV) — legacy MVC menu URLs */
  '/Accounts/AJV': '/accounts/ajv',
  '/Accounts/JournalVoucher': '/accounts/ajv',
  '/Accounts/SetupAJV': '/accounts/ajv',
  '/Accounts/tSTG_Vr/AJV': '/accounts/ajv',
  '/Setups/AJV': '/accounts/ajv',
  '/Accounts/Voucher/AJV': '/accounts/ajv',
  '/Accounts/Vouchers/AJV': '/accounts/ajv',
  '/Accounts/JournalVouchers': '/accounts/ajv',
  '/Accounts/SetupJournalVoucher': '/accounts/ajv',
  '/Accounts/tSTG_Vr': '/accounts/ajv',
  /** Database menu — voucher grid by TTCode */
  '/Accounts/AccountAJVGrid/AJV': '/accounts/ajv',
  '/Accounts/AccountAJVGrid/ajv': '/accounts/ajv',
  '/Accounts/AccountAJVGrid/BPV': '/accounts/bpv',
  '/Accounts/AccountAJVGrid/BRV': '/accounts/brv',
  '/Accounts/AccountAJVGrid/CPV': '/accounts/cpv',
  '/Accounts/AccountAJVGrid/CRV': '/accounts/crv',
  '/Accounts/AccountAJVGrid/OJV': '/accounts/ojv',
  '/Accounts/Voucher/BPV': '/accounts/bpv',
  '/Accounts/Voucher/BRV': '/accounts/brv',
  '/Accounts/Voucher/CPV': '/accounts/cpv',
  '/Accounts/Voucher/CRV': '/accounts/crv',
  '/Accounts/Voucher/OJV': '/accounts/ojv',
  /** Purchase — legacy MVC menu URLs (database murl) */
  '/Purchase/PgPurchaseGrid/PCHCR': '/purchase/PCHCR',
  '/Purchase/PgPurchaseGrid/PCHCA': '/purchase/PCHCA',
  '/Purchase/PgPurchaseGrid/PRTCR': '/purchase/PRTCR',
  '/Purchase/PgPurchaseGrid/PRTCA': '/purchase/PRTCA',
  '/Purchase/PgPurchaseGrid/pchcr': '/purchase/PCHCR',
  '/Purchase/PgPurchaseGrid/pchca': '/purchase/PCHCA',
  '/Purchase/PgPurchaseGrid/prtcr': '/purchase/PRTCR',
  '/Purchase/PgPurchaseGrid/prtca': '/purchase/PRTCA',
  '/Inventory/Purchase/PCHCR': '/purchase/PCHCR',
  '/Inventory/Purchase/PCHCA': '/purchase/PCHCA',
  '/Inventory/Purchase/PRTCR': '/purchase/PRTCR',
  '/Inventory/Purchase/PRTCA': '/purchase/PRTCA',
  '/Inventory/tSTG_SP/PCHCR': '/purchase/PCHCR',
  '/Inventory/tSTG_SP/PCHCA': '/purchase/PCHCA',
  '/Inventory/tSTG_SP/PRTCR': '/purchase/PRTCR',
  '/Inventory/tSTG_SP/PRTCA': '/purchase/PRTCA',
  '/Sale/PgSaleGrid/SLECR': '/sale/SLECR',
  '/Sale/PgSaleGrid/SLECA': '/sale/SLECA',
  '/Sale/PgSaleGrid/SRTCR': '/sale/SRTCR',
  '/Sale/PgSaleGrid/SRTCA': '/sale/SRTCA',
  '/Sale/PgSaleGrid/slecr': '/sale/SLECR',
  '/Sale/PgSaleGrid/sleca': '/sale/SLECA',
  '/Sale/PgSaleGrid/srtcr': '/sale/SRTCR',
  '/Sale/PgSaleGrid/srtca': '/sale/SRTCA',
  '/Inventory/Sale/SLECR': '/sale/SLECR',
  '/Inventory/Sale/SLECA': '/sale/SLECA',
  '/Inventory/Sale/SRTCR': '/sale/SRTCR',
  '/Inventory/Sale/SRTCA': '/sale/SRTCA',
  '/Inventory/tSTG_SP/SLECR': '/sale/SLECR',
  '/Inventory/tSTG_SP/SLECA': '/sale/SLECA',
  '/Inventory/tSTG_SP/SRTCR': '/sale/SRTCR',
  '/Inventory/tSTG_SP/SRTCA': '/sale/SRTCA',
  '/Sale/PgSalePos/SLE': '/sale/SLECA/pos',
  '/Sale/PgSalePos/sle': '/sale/SLECA/pos',
  '/Sale/PgSalePos/SLECA': '/sale/SLECA/pos',
  '/Sale/PgSalePos/sleca': '/sale/SLECA/pos',
  '/Inventory/Sale/PgSalePos/SLE': '/sale/SLECA/pos',
  /** Accounts reports — legacy MVC menu URLs */
  '/Accounts/PgAccountLedgerRpt': getReportRoutes('account-ledger').list,
  '/Accounts/PgAccountTrailBalRpt': getReportRoutes('trial-balance').list,
  '/Accounts/PgAccountLedgerReport': getReportRoutes('account-ledger').list,
  '/Accounts/PgAccountTrailBalReport': getReportRoutes('trial-balance').list,
  /** Database menu — StpAccount report URLs */
  '/StpAccount/RptAccountLedger': getReportRoutes('account-ledger').list,
  '/StpAccount/RptAccountLedgerRpt': getReportRoutes('account-ledger').list,
  '/StpAccount/RptAccountLedgerReport': getReportRoutes('account-ledger').list,
  '/StpAccount/RptAccountTrailBal': getReportRoutes('trial-balance').list,
  '/StpAccount/RptAccountTrail': getReportRoutes('trial-balance').list,
  '/StpAccount/RptAccountTrailBalRpt': getReportRoutes('trial-balance').list,
  '/StpAccount/RptAccountTrialBal': getReportRoutes('trial-balance').list,
  '/StpAccount/RptAccountTrialBalRpt': getReportRoutes('trial-balance').list,
  '/StpAccount/RptTrailBalance': getReportRoutes('trial-balance').list,
  '/StpAccount/RptTrialBalance': getReportRoutes('trial-balance').list,
  /** Inventory reports — StpInventory legacy URLs */
  '/StpInventory/RptSpItemLedger': getInventoryReportRoutes('item-ledger').list,
  '/StpInventory/RptSpItemTrail': getInventoryReportRoutes('item-trial').list,
  '/Inventory/RptSpItemLedger': getInventoryReportRoutes('item-ledger').list,
  '/Inventory/RptSpItemTrail': getInventoryReportRoutes('item-trial').list,
  /** Inventory Store documents — legacy Blazor grid URLs */
  '/Inventory/PgInventoryGrid/OBN': '/inventory/OBN',
  '/Inventory/PgInventoryGrid/MIN': '/inventory/MIN',
  '/Inventory/PgInventoryGrid/STS': '/inventory/STS',
  '/Inventory/PgInventoryGrid/GRT': '/inventory/GRT',
  '/Inventory/PgInventoryGrid/obn': '/inventory/OBN',
  '/Inventory/PgInventoryGrid/min': '/inventory/MIN',
  '/Inventory/PgInventoryGrid/sts': '/inventory/STS',
  '/Inventory/PgInventoryGrid/grt': '/inventory/GRT',
  '/Inventory/tSTI_IDs/OBN': '/inventory/OBN',
  '/Inventory/tSTI_IDs/MIN': '/inventory/MIN',
  '/Inventory/tSTI_IDs/STS': '/inventory/STS',
  '/Inventory/tSTI_IDs/GRT': '/inventory/GRT',
  /** Mobile Sales Order — legacy / mobile menu URLs */
  '/Mobile/PgSalesOrderGrid/SOM': '/mobile-so/SOM',
  '/Mobile/PgSalesOrderGrid/som': '/mobile-so/SOM',
  '/Mobile/tTI_SO/SOM': '/mobile-so/SOM',
  '/Sale/PgSalesOrderGrid/SOM': '/mobile-so/SOM',
}

/** Resolve Accounts menu items by display name when murl is empty */
export function resolveAccountsMenuByName(menuName) {
  const name = (menuName || '').trim().toLowerCase()
  if (
    name === 'account dashboard' ||
    name === 'accounts dashboard' ||
    name === 'account dash board'
  ) {
    return ROUTES.DASHBOARD_ACCOUNTS
  }
  return resolveReportMenuByName(menuName) || resolveVoucherMenuByName(menuName)
}

/** Resolve module dashboards by menu display name */
export function resolveModuleDashboardByName(menuName) {
  const name = (menuName || '').trim().toLowerCase()
  if (
    name === 'account dashboard' ||
    name === 'accounts dashboard' ||
    name === 'account dash board'
  ) {
    return ROUTES.DASHBOARD_ACCOUNTS
  }
  if (name === 'purchase dashboard' || name === 'purchases dashboard') {
    return ROUTES.DASHBOARD_PURCHASE
  }
  if (
    name === 'sale dashboard' ||
    name === 'sales dashboard' ||
    name === 'sale dash board'
  ) {
    return ROUTES.DASHBOARD_SALES
  }
  if (name === 'inventory dashboard' || name === 'stock dashboard') {
    return ROUTES.DASHBOARD_INVENTORY
  }
  return null
}

/**
 * Looks up a legacy MVC murl in MENU_URL_MAP (case-insensitive).
 * @param {string} path — e.g. /Setups/SetupCurrencies
 * @returns {string|null} React route or null if unmapped
 */
function lookupMenuUrl(path) {
  if (!path?.trim()) return null

  const normalized = path.startsWith('/') ? path : `/${path}`
  if (MENU_URL_MAP[normalized]) return MENU_URL_MAP[normalized]

  const match = Object.entries(MENU_URL_MAP).find(
    ([key]) => key.toLowerCase() === normalized.toLowerCase()
  )
  if (match) return match[1]

  const itemClassPath = resolveItemClassificationMenuPath(normalized)
  if (itemClassPath) return itemClassPath

  const voucherPath = resolveVoucherMenuPath(normalized)
  if (voucherPath) return voucherPath

  const purchasePath = resolvePurchaseMenuPath(normalized)
  if (purchasePath) return purchasePath

  const salePath = resolveSaleMenuPath(normalized)
  if (salePath) return salePath

  const reportPath = resolveReportMenuPath(normalized)
  if (reportPath) return reportPath

  const inventoryReportPath = resolveInventoryReportMenuPath(normalized)
  if (inventoryReportPath) return inventoryReportPath

  const inventoryStorePath = resolveInventoryStoreMenuPath(normalized)
  if (inventoryStorePath) return inventoryStorePath

  const mobileSoPath = resolveMobileSoMenuPath(normalized)
  if (mobileSoPath) return mobileSoPath

  const coaTypedPath = resolveCoaTypedMenuPath(normalized)
  if (coaTypedPath) return coaTypedPath

  return resolveShopParameterMenuPath(normalized)
}

/**
 * Converts API murl to a React Router path.
 * Empty murl = parent-only menu (expandable, no navigation).
 * @param {string} murl
 * @param {string} [menuName] — fallback when murl is unmapped (e.g. "Item - Level 1")
 * @returns {string}
 */
export function resolveMenuPath(murl, menuName) {
  if (!murl?.trim()) {
    return (
      resolveModuleDashboardByName(menuName) ||
      resolveAccountsMenuByName(menuName) ||
      resolveItemClassificationMenuByName(menuName) ||
      resolveInventoryStoreMenuByName(menuName) ||
      resolveInventoryReportMenuByName(menuName) ||
      resolveMobileSoMenuByName(menuName) ||
      resolveCoaTypedMenuByName(menuName) ||
      ''
    )
  }

  const path = murl.startsWith('/') ? murl : `/${murl}`
  return (
    lookupMenuUrl(path) ||
    resolveModuleDashboardByName(menuName) ||
    resolveItemClassificationMenuByName(menuName) ||
    resolveReportMenuByName(menuName) ||
    resolveInventoryStoreMenuByName(menuName) ||
    resolveInventoryReportMenuByName(menuName) ||
    resolveMobileSoMenuByName(menuName) ||
    resolveVoucherMenuByName(menuName) ||
    resolvePurchaseMenuByName(menuName) ||
    resolveSaleMenuByName(menuName) ||
    resolveCoaTypedMenuByName(menuName) ||
    `/module${path}`
  )
}

/**
 * Resolves /module/... legacy paths to implemented React routes.
 * Used when sidebar cache still points at /module/Setups/SetupCurrencies.
 * @param {string} pathname — full pathname e.g. /module/Setups/SetupCurrencies
 * @returns {string|null}
 */
export function resolveModuleLegacyPath(pathname) {
  if (!pathname?.trim()) return null

  const legacy = pathname.replace(/^\/module/i, '')
  return lookupMenuUrl(legacy)
}

/** Helper to build edit/detail paths with a username */
export const userRoutes = {
  edit: (username) => `/users/${encodeURIComponent(username)}/edit`,
  detail: (username) => `/users/${encodeURIComponent(username)}`,
}

/** Helper to build currency edit/view paths with curCode */
export const currencyRoutes = {
  edit: (curCode) => `/setups/currency/edit/${encodeURIComponent(curCode)}`,
  view: (curCode) => `/setups/currency/view/${encodeURIComponent(curCode)}`,
}

/** Helper to build department edit/view paths with deptCode */
export const departmentRoutes = {
  edit: (deptCode) => `/setups/departments/edit/${encodeURIComponent(deptCode)}`,
  view: (deptCode) => `/setups/departments/view/${encodeURIComponent(deptCode)}`,
}

/** Helper to build employee edit/view paths with empCode */
export const employeeRoutes = {
  edit: (empCode) => `/setups/employees/edit/${encodeURIComponent(empCode)}`,
  view: (empCode) => `/setups/employees/view/${encodeURIComponent(empCode)}`,
}

/** Helper to build store edit/view paths with storeCode */
export const storeRoutes = {
  edit: (storeCode) => `/setups/stores/edit/${encodeURIComponent(storeCode)}`,
  view: (storeCode) => `/setups/stores/view/${encodeURIComponent(storeCode)}`,
}

/** Helper to build unit edit/view paths with unitCode */
export const unitRoutes = {
  edit: (unitCode) => `/setups/units/edit/${encodeURIComponent(unitCode)}`,
  view: (unitCode) => `/setups/units/view/${encodeURIComponent(unitCode)}`,
}

/** Helper to build type edit/view paths with typeCode */
export const typeRoutes = {
  edit: (typeCode) => `/setups/types/edit/${encodeURIComponent(typeCode)}`,
  view: (typeCode) => `/setups/types/view/${encodeURIComponent(typeCode)}`,
}

/** Helper to build group edit/view paths with groupCode */
export const groupRoutes = {
  edit: (groupCode) => `/setups/groups/edit/${encodeURIComponent(groupCode)}`,
  view: (groupCode) => `/setups/groups/view/${encodeURIComponent(groupCode)}`,
}

/** Helper to build grade edit/view paths with gradeCode */
export const gradeRoutes = {
  edit: (gradeCode) => `/setups/grades/edit/${encodeURIComponent(gradeCode)}`,
  view: (gradeCode) => `/setups/grades/view/${encodeURIComponent(gradeCode)}`,
}

/** Helper to build tax edit/view paths with taxCode */
export const taxRoutes = {
  edit: (taxCode) => `/setups/taxes/edit/${encodeURIComponent(taxCode)}`,
  view: (taxCode) => `/setups/taxes/view/${encodeURIComponent(taxCode)}`,
}

/** Helper to build shop edit/view paths with shopCode */
export const shopRoutes = {
  edit: (shopCode) => `/setups/shops/edit/${encodeURIComponent(shopCode)}`,
  view: (shopCode) => `/setups/shops/view/${encodeURIComponent(shopCode)}`,
}

/** Helper to build IMCL1 edit/view paths */
export const imcl1Routes = {
  edit: (code) => `/item-classification/imcl1/edit/${encodeURIComponent(code)}`,
  view: (code) => `/item-classification/imcl1/view/${encodeURIComponent(code)}`,
}

export const imcl2Routes = {
  edit: (code) => `/item-classification/imcl2/edit/${encodeURIComponent(code)}`,
  view: (code) => `/item-classification/imcl2/view/${encodeURIComponent(code)}`,
}

export const imcl3Routes = {
  edit: (code) => `/item-classification/imcl3/edit/${encodeURIComponent(code)}`,
  view: (code) => `/item-classification/imcl3/view/${encodeURIComponent(code)}`,
}

export const imcl4Routes = {
  edit: (code) => `/item-classification/imcl4/edit/${encodeURIComponent(code)}`,
  view: (code) => `/item-classification/imcl4/view/${encodeURIComponent(code)}`,
}

/** Helper to build AJV edit path with voucher number */
export const ajvRoutes = {
  edit: (vrNo) => getVoucherRoutes('ajv').edit(vrNo),
}

/** Build list/create/edit paths for any voucher slug (ajv, bpv, …) */
export const voucherRoutes = {
  edit: (slug, vrNo) => getVoucherRoutes(slug).edit(vrNo),
  list: (slug) => getVoucherRoutes(slug).list,
  create: (slug) => getVoucherRoutes(slug).create,
}

/** Build list/create/edit paths for purchase transaction types */
export const purchaseRoutes = {
  list: (pTranType) => getPurchaseRoutes(pTranType).list,
  create: (pTranType) => getPurchaseRoutes(pTranType).add,
  edit: (pTranType, spInvNo) => getPurchaseRoutes(pTranType).edit(spInvNo),
  addFromSource: (pTranType, spNo) => getPurchaseRoutes(pTranType).addFromSource(spNo),
}

/** Build list/create/edit paths for sale transaction types */
export const saleRoutes = {
  list: (pTranType) => getSaleRoutes(pTranType).list,
  create: (pTranType) => getSaleRoutes(pTranType).add,
  edit: (pTranType, spInvNo) => getSaleRoutes(pTranType).edit(spInvNo),
  addFromSource: (pTranType, spNo) => getSaleRoutes(pTranType).addFromSource(spNo),
  pos: (pTranType) => getSaleRoutes(pTranType).pos,
}

/** Build list/create/edit paths for inventory store transaction types */
export const inventoryStoreRoutes = {
  list: (pTranType) => getInventoryStoreRoutes(pTranType).list,
  create: (pTranType) => getInventoryStoreRoutes(pTranType).add,
  edit: (pTranType, invDocNo) => getInventoryStoreRoutes(pTranType).edit(invDocNo),
  addFromSource: (pTranType, invDocNo) =>
    getInventoryStoreRoutes(pTranType).addFromSource(invDocNo),
}
