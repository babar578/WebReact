import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { extractApiList } from '../utils/apiList'
import { getApiErrorMessage } from '../utils/apiError'
import { fetchWithRetry, sleep } from '../utils/fetchWithRetry'
import { ajvLookupService } from './ajvLookupService'
import { glAccountLookupService } from './glAccountLookupService'
import { shopService } from './shopService'
import { storeService } from './storeService'
import { imcl4Service } from './imcl4Service'
import { taxService } from './taxService'
import { gradeService } from './gradeService'
import { shopLookupService } from './shopLookupService'

const LIST_GAP_MS = 350

function mapPickerRow(r) {
  return {
    IMCL4Code: r.IMCL4Code ?? r.imcL4Code ?? 0,
    IMCL4Name: r.IMCL4Name || r.imcL4Name || '',
    IMCL4Desc: r.IMCL4Desc || r.imcL4Desc || '',
    UnitName: r.UnitName || r.unitName || '',
    PricePurchase: r.PricePurchase ?? r.pricePurchase ?? 0,
    TaxCodeGST_PCH: r.TaxCodeGST_PCH ?? r.taxCodeGST_PCH ?? r.TaxCodeGST ?? 0,
    TaxNameGST_PCH: r.TaxNameGST_PCH || r.taxNameGST_PCH || r.TaxNameGST || '',
    IsFracQtyAllow: r.IsFracQtyAllow ?? r.isFracQtyAllow ?? false,
    IsSrNoRequired: r.IsSrNoRequired ?? r.isSrNoRequired ?? false,
  }
}

function mapGlSuppliers(rows) {
  return (rows || [])
    .filter((row) => Number(row.code ?? row.GLCL4Code) > 0)
    .map((row) => ({
      code: Number(row.code ?? row.GLCL4Code),
      name: row.name || row.GLCL4Name || '',
      abbr: row.abbr || row.GLCL4Abbr || '',
      label: row.label || `${row.code} | ${row.abbr || ''} | ${row.name || ''}`.trim(),
      pAddress: row.PAddress || row.pAddress || '',
      ntnNo: row.NTNNo || row.ntnNo || '',
      gstNo: row.GSTNo || row.gstNo || '',
      mobile: row.Mobile || row.mobile || '',
    }))
}

function mapItems(rows) {
  return (rows || [])
    .map((r) => (r.IMCL4Code != null || r.imcL4Code != null ? r : mapPickerRow(r)))
    .filter((r) => Number(r.IMCL4Code) > 0)
    .map((r) => ({
      code: Number(r.IMCL4Code),
      name: r.IMCL4Name || '',
      desc: r.IMCL4Desc || '',
      unitName: r.UnitName || '',
      pricePurchase: Number(r.PricePurchase) || 0,
      taxCodeGst: Number(r.TaxCodeGST_PCH ?? r.TaxCodeGST) || 0,
      taxNameGst: r.TaxNameGST_PCH || r.TaxNameGST || '',
      isFracQtyAllow: Boolean(r.IsFracQtyAllow),
      isSrNoRequired: Boolean(r.IsSrNoRequired),
      label: `${r.IMCL4Code} | ${r.IMCL4Name || ''}`,
    }))
}

function mapStores(rows) {
  return (rows || [])
    .filter((r) => {
      const code = Number(r.StoreCode ?? r.storeCode) || 0
      const active = r.IsActive ?? r.isActive ?? true
      return code > 0 && active !== false
    })
    .map((r) => {
      const code = Number(r.StoreCode ?? r.storeCode)
      const name = r.StoreName || r.storeName || ''
      return {
        code,
        name,
        label: name || String(code),
      }
    })
    .sort((a, b) => a.label.localeCompare(b.label))
}

function mapShops(rows) {
  return shopLookupService.toOptions(rows)
}

function mapGrades(rows) {
  return (rows || [])
    .filter((r) => Number(r.GradeCode) > 0)
    .map((r) => ({
      code: Number(r.GradeCode),
      name: r.GradeName || '',
      label: r.GradeName || String(r.GradeCode),
    }))
}

function mapTaxes(rows) {
  return (rows || []).map((r) => ({
    code: Number(r.code ?? r.TaxCode),
    name: r.name ?? r.TaxName ?? '',
    per: Number(r.TaxPer ?? r.taxPer ?? r.per) || 0,
    label: r.label ?? `${r.code ?? r.TaxCode} | ${r.name ?? r.TaxName ?? ''}`,
  }))
}

export const purchaseLookupService = {
  async getSuppliers() {
    const accounts = await glAccountLookupService.getByAccountType('VENDOR')
    return mapGlSuppliers(accounts)
  },

  async getCustomers() {
    const accounts = await glAccountLookupService.getByAccountType('CUSTOMER')
    return mapGlSuppliers(accounts)
  },

  async getBanks() {
    return glAccountLookupService.getByAccountType('BANK')
  },

  async getCashAccounts() {
    return glAccountLookupService.getByAccountType('CASH')
  },

  async getCurrencies() {
    return ajvLookupService.getCurrencies()
  },

  async getDepartments() {
    return ajvLookupService.getDepartments()
  },

  async getEmployees() {
    return ajvLookupService.getEmployees()
  },

  async getShops() {
    const rows = await shopService.getShops()
    return mapShops(rows)
  },

  async getStores() {
    const rows = await storeService.getStores()
    return mapStores(rows)
  },

  async getItems() {
    const rows = await imcl4Service.getAll()
    return mapItems(rows)
  },

  /** Store + FY scoped item list — same picker API as legacy purchase form */
  async getItemsForPurchase({ fyCode, storeCode, dateAsOn } = {}) {
    const fy = Number(fyCode) || 0
    const store = Number(storeCode) || 0
    if (!fy || !store) return []

    const rows = await fetchWithRetry(() =>
      imcl4Service.getPicker({
        pFYCode: fy,
        pStoreCode: store,
        pDateAsOn: dateAsOn || new Date().toISOString(),
      })
    )
    return mapItems(rows)
  },

  async getTaxes() {
    const rows = await taxService.getTaxes()
    return mapTaxes(
      rows.map((t) => ({
        code: t.TaxCode,
        name: t.TaxName,
        per: t.TaxPer,
        label: `${t.TaxCode} | ${t.TaxName}`,
      }))
    )
  },

  async getGrades() {
    const rows = await gradeService.getGrades()
    return mapGrades(rows)
  },

  async getTransactionTypes() {
    const { data } = await fetchWithRetry(
      () => apiClient.get(API_ENDPOINTS.TST_TTS.LIST),
      { retries: 2, delayMs: 500 }
    )
    const rows = Array.isArray(data) ? data : []
    return rows.map((r) => ({
      code: r.TTCode || r.ttCode || '',
      name: r.TTName || r.ttName || '',
      label: `${r.TTCode || r.ttCode || ''} — ${r.TTName || r.ttName || ''}`,
    }))
  },

  /** Sequential load with retry — avoids cold-start failures when many APIs fire at once */
  async loadCoreLookups() {
    const errors = []
    let currencies = []
    let departments = []
    let employees = []
    let shops = []
    let stores = []
    let taxes = []
    let grades = []

    try {
      currencies = await fetchWithRetry(() => this.getCurrencies())
      if (!currencies.length) {
        errors.push('Currency: No currencies returned from GET /tST_Curs/GettST_CurAsync')
      }
    } catch (err) {
      errors.push(`Currency: ${getApiErrorMessage(err, 'load failed')}`)
    }

    await sleep(LIST_GAP_MS)

    try {
      departments = await this.getDepartments()
    } catch (err) {
      errors.push(`Departments: ${getApiErrorMessage(err, 'load failed')}`)
    }

    await sleep(LIST_GAP_MS)

    try {
      employees = await this.getEmployees()
    } catch (err) {
      errors.push(`Employees: ${getApiErrorMessage(err, 'load failed')}`)
    }

    await sleep(LIST_GAP_MS)

    try {
      shops = await fetchWithRetry(() => this.getShops())
      if (!shops.length) {
        errors.push('Shops: No shops returned from GET /tST_Shops/GettST_ShopsAsync')
      }
    } catch (err) {
      errors.push(`Shops: ${getApiErrorMessage(err, 'load failed')}`)
    }

    await sleep(LIST_GAP_MS)

    try {
      stores = await fetchWithRetry(() => this.getStores())
      if (!stores.length) {
        errors.push('Stores: No stores returned from GET /tSC_Stores/GettSC_IMStoreAsync')
      }
    } catch (err) {
      errors.push(`Stores: ${getApiErrorMessage(err, 'load failed')}`)
    }

    await sleep(LIST_GAP_MS)

    try {
      taxes = await this.getTaxes()
    } catch (err) {
      errors.push(`Taxes: ${getApiErrorMessage(err, 'load failed')}`)
    }

    await sleep(LIST_GAP_MS)

    try {
      grades = await this.getGrades()
    } catch (err) {
      errors.push(`Grades: ${getApiErrorMessage(err, 'load failed')}`)
    }

    return { currencies, departments, employees, shops, stores, taxes, grades, errors }
  },

  async loadSuppliers() {
    return fetchWithRetry(() => this.getSuppliers())
  },

  async loadCustomers() {
    return fetchWithRetry(() => this.getCustomers())
  },

  async loadItems() {
    return fetchWithRetry(() => this.getItems())
  },
}
