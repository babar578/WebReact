/**
 * Lookups for Inventory Store documents (stores, currency, items, dept/emp/shop/grade).
 */

import { getApiErrorMessage } from '../utils/apiError'
import { sleep } from '../utils/fetchWithRetry'
import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { extractApiList } from '../utils/apiList'
import { ajvLookupService } from './ajvLookupService'
import { storeService } from './storeService'
import { imcl4Service } from './imcl4Service'
import { gradeService } from './gradeService'
import { shopService } from './shopService'
import { shopLookupService } from './shopLookupService'

const LIST_GAP_MS = 350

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
      return { code, name, label: name || String(code) }
    })
    .sort((a, b) => a.label.localeCompare(b.label))
}

function mapItems(rows) {
  return (rows || [])
    .filter((r) => {
      const code = Number(r.IMCL4Code ?? r.imcL4Code ?? r.code) || 0
      const active = r.IsActive ?? r.isActive ?? true
      return code > 0 && active !== false
    })
    .map((r) => {
      const code = Number(r.IMCL4Code ?? r.imcL4Code ?? r.code)
      const name = r.IMCL4Name || r.imcL4Name || r.name || ''
      return {
        code,
        name,
        desc: r.IMCL4Desc || r.imcL4Desc || r.desc || '',
        unitName: r.UnitName || r.unitName || '',
        uom: r.UOM || r.uom || r.UnitName || '',
        rate: Number(r.Rate ?? r.rate ?? r.PricePurchase ?? r.BalQtyRate) || 0,
        balQty: Number(r.BalQty ?? r.balQty ?? r.xQtyBal) || 0,
        batchNo: r.BatchNo || r.batchNo || '',
        lotNo: r.LotNo || r.lotNo || '',
        srNo: r.SrNo || r.srNo || '',
        gradeCode: Number(r.GradeCode ?? r.gradeCode) || 0,
        gradeName: r.GradeName || r.gradeName || '',
        isFracQtyAllow: Boolean(r.IsFracQtyAllow ?? r.isFracQtyAllow),
        isSrNoRequired: Boolean(r.IsSrNoRequired ?? r.isSrNoRequired),
        image: r.IMCL4Image || r.imcl4Image || '',
        label: `${code} | ${name}`,
      }
    })
}

function mapGrades(rows) {
  return (rows || [])
    .filter((r) => Number(r.GradeCode ?? r.gradeCode) > 0)
    .map((r) => ({
      code: Number(r.GradeCode ?? r.gradeCode),
      name: r.GradeName || r.gradeName || '',
      label: r.GradeName || r.gradeName || String(r.GradeCode),
    }))
}

export const inventoryLookupsService = {
  async loadCoreLookups() {
    const errors = []
    let currencies = []
    let departments = []
    let employees = []
    let shops = []
    let stores = []
    let grades = []

    try {
      currencies = await ajvLookupService.getCurrencies()
    } catch (err) {
      errors.push(`Currency: ${getApiErrorMessage(err, 'Failed')}`)
    }
    await sleep(LIST_GAP_MS)

    try {
      departments = await ajvLookupService.getDepartments()
    } catch (err) {
      errors.push(`Departments: ${getApiErrorMessage(err, 'Failed')}`)
    }
    await sleep(LIST_GAP_MS)

    try {
      employees = await ajvLookupService.getEmployees()
    } catch (err) {
      errors.push(`Employees: ${getApiErrorMessage(err, 'Failed')}`)
    }
    await sleep(LIST_GAP_MS)

    try {
      const shopRows = await shopService.getShops()
      shops = shopLookupService.toOptions(shopRows)
    } catch (err) {
      errors.push(`Shops: ${getApiErrorMessage(err, 'Failed')}`)
    }
    await sleep(LIST_GAP_MS)

    try {
      const storeRows = await storeService.getStores()
      stores = mapStores(storeRows)
    } catch (err) {
      errors.push(`Stores: ${getApiErrorMessage(err, 'Failed')}`)
    }
    await sleep(LIST_GAP_MS)

    try {
      const gradeRows = await gradeService.getGrades()
      grades = mapGrades(gradeRows)
    } catch (err) {
      errors.push(`Grades: ${getApiErrorMessage(err, 'Failed')}`)
    }

    return { currencies, departments, employees, shops, stores, grades, errors }
  },

  /** OBN — active item master */
  async loadItemMaster() {
    const rows = await imcl4Service.getAll()
    return mapItems(rows)
  },

  /**
   * MIN / STS / GRT — store stock SX picker.
   * @param {{ fyCode: number, dateAsOn: string, storeCode: number }} params
   */
  async loadStoreStockPicker({ fyCode, dateAsOn, storeCode }) {
    if (!fyCode || !storeCode) return []
    const rows = await imcl4Service.getPicker({
      pFYCode: Number(fyCode) || 0,
      pDateAsOn: dateAsOn || new Date().toISOString().slice(0, 10),
      pStoreCode: Number(storeCode) || 0,
    })
    return mapItems(rows)
  },

  async loadTransactionTypes() {
    const { data } = await apiClient.get(API_ENDPOINTS.TST_TTS.LIST)
    return extractApiList(data)
  },
}
