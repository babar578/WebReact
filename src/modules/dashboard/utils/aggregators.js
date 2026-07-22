/**
 * Pure aggregators — transform live ERP rows into dashboard metrics.
 * No network calls; no hardcoded business figures.
 */

import {
  addDays,
  inRange,
  isSameDay,
  monthKey,
  startOfWeek,
  todayKey,
  toDateKey,
} from './format'

const SALE_TT = new Set(['SLE'])
const SALE_RET_TT = new Set(['SRT'])
const PURCHASE_TT = new Set(['PCH'])
const PURCHASE_RET_TT = new Set(['PRT'])

function num(v) {
  const n = Number(v)
  return Number.isFinite(n) ? n : 0
}

function signedSpAmount(row) {
  const amt = num(row.xAmtNet ?? row.xAmtNetBase)
  const tt = String(row.TTCode || '').toUpperCase()
  if (SALE_RET_TT.has(tt) || PURCHASE_RET_TT.has(tt)) return -Math.abs(amt)
  return amt
}

function isSaleDoc(row) {
  const tt = String(row.TTCode || '').toUpperCase()
  return SALE_TT.has(tt) || SALE_RET_TT.has(tt)
}

function isPurchaseDoc(row) {
  const tt = String(row.TTCode || '').toUpperCase()
  return PURCHASE_TT.has(tt) || PURCHASE_RET_TT.has(tt)
}

function groupSum(rows, keyFn, valueFn) {
  const map = new Map()
  for (const row of rows) {
    const key = keyFn(row)
    if (!key) continue
    map.set(key, (map.get(key) || 0) + valueFn(row))
  }
  return [...map.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value))
}

function seriesByDay(rows, dateFn, valueFn, days = 14) {
  const end = todayKey()
  const start = addDays(end, -(days - 1))
  const bucket = new Map()
  for (let i = 0; i < days; i += 1) {
    bucket.set(addDays(start, i), 0)
  }
  for (const row of rows) {
    const d = toDateKey(dateFn(row))
    if (!bucket.has(d)) continue
    bucket.set(d, bucket.get(d) + valueFn(row))
  }
  return [...bucket.entries()].map(([date, value]) => ({ date, value }))
}

function seriesByMonth(rows, dateFn, valueFn) {
  const map = new Map()
  for (const row of rows) {
    const m = monthKey(dateFn(row))
    if (!m) continue
    map.set(m, (map.get(m) || 0) + valueFn(row))
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([month, value]) => ({ month, value }))
}

function periodTotals(rows, dateFn, valueFn, today = todayKey()) {
  const weekStart = startOfWeek(today)
  const monthStart = `${today.slice(0, 7)}-01`
  let todayAmt = 0
  let weekAmt = 0
  let monthAmt = 0
  let ytdAmt = 0
  for (const row of rows) {
    const d = toDateKey(dateFn(row))
    if (!d) continue
    const v = valueFn(row)
    ytdAmt += v
    if (d === today) todayAmt += v
    if (d >= weekStart && d <= today) weekAmt += v
    if (d >= monthStart && d <= today) monthAmt += v
  }
  return { today: todayAmt, week: weekAmt, month: monthAmt, ytd: ytdAmt }
}

function growthPct(current, previous) {
  if (!previous) return current ? 100 : 0
  return ((current - previous) / Math.abs(previous)) * 100
}

function statusCounts(rows) {
  let pending = 0
  let locked = 0
  let posted = 0
  let open = 0
  for (const row of rows) {
    if (row.IsPosted) posted += 1
    else if (row.IsLocked) locked += 1
    else open += 1
    if (!row.IsPosted) pending += 1
  }
  return { pending, locked, posted, open, total: rows.length }
}

/**
 * @param {{
 *   spHeaders: object[],
 *   spLines: object[],
 *   vouchers: object[],
 *   trialBalance: object[],
 *   invHeaders: object[],
 *   itemTrial: object[],
 *   stores: object[],
 *   employees: object[],
 *   dateFrom?: string,
 *   dateTo?: string,
 * }} raw
 */
export function buildDashboardBundle(raw) {
  const today = todayKey()
  const spAll = (raw.spHeaders || []).filter((r) => Number(r.SPInvNo) > 0)
  const sales = spAll.filter(isSaleDoc)
  const purchases = spAll.filter(isPurchaseDoc)
  const saleInvoices = sales.filter((r) => SALE_TT.has(String(r.TTCode || '').toUpperCase()))
  const saleReturns = sales.filter((r) => SALE_RET_TT.has(String(r.TTCode || '').toUpperCase()))
  const purchaseInvoices = purchases.filter((r) =>
    PURCHASE_TT.has(String(r.TTCode || '').toUpperCase())
  )
  const purchaseReturns = purchases.filter((r) =>
    PURCHASE_RET_TT.has(String(r.TTCode || '').toUpperCase())
  )

  const saleAmt = (r) => signedSpAmount(r)
  const purchaseAmt = (r) => Math.abs(signedSpAmount(r)) * (PURCHASE_RET_TT.has(String(r.TTCode || '').toUpperCase()) ? -1 : 1)

  const salesPeriod = periodTotals(sales, (r) => r.SPInvDate, saleAmt, today)
  const purchasePeriod = periodTotals(purchases, (r) => r.SPInvDate, purchaseAmt, today)

  const yesterday = addDays(today, -1)
  const salesYesterday = sales
    .filter((r) => isSameDay(r.SPInvDate, yesterday))
    .reduce((s, r) => s + saleAmt(r), 0)
  const purchaseYesterday = purchases
    .filter((r) => isSameDay(r.SPInvDate, yesterday))
    .reduce((s, r) => s + purchaseAmt(r), 0)

  const vouchers = (raw.vouchers || []).filter((r) => Number(r.VrNo) > 0)
  const voucherByType = {}
  for (const v of vouchers) {
    const tt = String(v.TTCode || '').toUpperCase() || 'UNK'
    if (!voucherByType[tt]) voucherByType[tt] = { count: 0, debit: 0, credit: 0 }
    voucherByType[tt].count += 1
    voucherByType[tt].debit += num(v.AmtDR)
    voucherByType[tt].credit += num(v.AmtCR)
  }

  const collectionsToday = vouchers
    .filter((v) => ['CRV', 'BRV'].includes(String(v.TTCode || '').toUpperCase()) && isSameDay(v.VrDate, today))
    .reduce((s, v) => s + Math.max(num(v.AmtDR), num(v.AmtCR)), 0)

  const paymentsToday = vouchers
    .filter((v) => ['CPV', 'BPV'].includes(String(v.TTCode || '').toUpperCase()) && isSameDay(v.VrDate, today))
    .reduce((s, v) => s + Math.max(num(v.AmtDR), num(v.AmtCR)), 0)

  const tb = raw.trialBalance || []
  const byType3 = (type) =>
    tb.filter((r) => String(r.GLCL3Type || '').toUpperCase() === type)
  const byType1 = (type) =>
    tb.filter((r) => String(r.GLCL1Type || '').toUpperCase() === type)

  const sumCl = (rows) => rows.reduce((s, r) => s + num(r.AmtCLBase), 0)
  const sumDr = (rows) => rows.reduce((s, r) => s + num(r.AmtDRBase), 0)
  const sumCr = (rows) => rows.reduce((s, r) => s + num(r.AmtCRBase), 0)

  const cashBalance = sumCl(byType3('CASH'))
  const bankBalance = sumCl(byType3('BANK'))
  const receivables = sumCl(byType3('CUSTOMER'))
  const payables = Math.abs(sumCl(byType3('VENDOR')))
  const income = sumCr(byType1('INCOME'))
  const expense = sumDr(byType1('EXPENSE'))
  const assets = sumCl(byType1('ASSET'))
  const liabilities = Math.abs(sumCl(byType1('LIABILITY')))
  const capital = Math.abs(sumCl(byType1('CAPITAL')))
  const profitLoss = income - expense

  const topCustomers = groupSum(
    saleInvoices,
    (r) => r.GLCL4Name || `Cust #${r.GLCL4Code}`,
    (r) => num(r.xAmtNet)
  ).slice(0, 8)

  const topVendors = groupSum(
    purchaseInvoices,
    (r) => r.GLCL4Name || `Vendor #${r.GLCL4Code}`,
    (r) => num(r.xAmtNet)
  ).slice(0, 8)

  const lines = (raw.spLines || []).filter((r) => Number(r.SPInvLNo) > 0 && Number(r.IMCL4Code) > 0)
  const saleLineNos = new Set(
    saleInvoices.map((h) => Number(h.SPInvNo)).filter(Boolean)
  )
  const saleLines = lines.filter((l) => saleLineNos.has(Number(l.SPInvNo ?? l.spInvNo)))

  const topProducts = groupSum(
    saleLines,
    (r) => r.IMCL4Name || r.imcl4Name || `Item #${r.IMCL4Code || r.imcl4Code}`,
    (r) => num(r.xAmtNet ?? r.Qty)
  ).slice(0, 8)

  const salesmanMap = new Map()
  for (const row of saleInvoices) {
    const name = row.EmpName || row.UName || 'Unassigned'
    salesmanMap.set(name, (salesmanMap.get(name) || 0) + num(row.xAmtNet))
  }
  const topSalesmen = [...salesmanMap.entries()]
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8)

  const salesTrendDaily = seriesByDay(sales, (r) => r.SPInvDate, saleAmt, 14)
  const purchaseTrendDaily = seriesByDay(purchases, (r) => r.SPInvDate, purchaseAmt, 14)
  const salesTrendMonthly = seriesByMonth(sales, (r) => r.SPInvDate, saleAmt)
  const purchaseTrendMonthly = seriesByMonth(purchases, (r) => r.SPInvDate, purchaseAmt)

  const shopHeat = groupSum(
    saleInvoices,
    (r) => r.ShopName || r.StoreName || `Shop #${r.ShopCode || r.StoreCode || 0}`,
    (r) => num(r.xAmtNet)
  )

  const itemTrial = raw.itemTrial || []
  const stockRows = itemTrial.filter((r) => Number(r.IMCL4Code) > 0)
  const inventoryValue = stockRows.reduce((s, r) => s + num(r.AmtCLBase || r.AmtCL), 0)
  const lowStock = stockRows
    .filter((r) => num(r.QtyCL) > 0 && num(r.QtyCL) <= 10)
    .sort((a, b) => num(a.QtyCL) - num(b.QtyCL))
    .slice(0, 12)
  const outOfStock = stockRows.filter((r) => num(r.QtyCL) <= 0).slice(0, 12)
  const fastMoving = [...stockRows]
    .sort((a, b) => num(b.QtyI) + num(b.QtyR) - (num(a.QtyI) + num(a.QtyR)))
    .slice(0, 10)
  const slowMoving = [...stockRows]
    .filter((r) => num(r.QtyCL) > 0)
    .sort((a, b) => num(a.QtyI) + num(a.QtyR) - (num(b.QtyI) + num(b.QtyR)))
    .slice(0, 10)
  const deadStock = stockRows.filter(
    (r) => num(r.QtyCL) > 0 && num(r.QtyI) === 0 && num(r.QtyR) === 0
  ).slice(0, 12)

  const abcSorted = [...stockRows]
    .map((r) => ({
      name: r.IMCL4Name || r.IMCL4CodeU || `#${r.IMCL4Code}`,
      value: num(r.AmtCLBase || r.AmtCL),
      qty: num(r.QtyCL),
    }))
    .sort((a, b) => b.value - a.value)
  const abcTotal = abcSorted.reduce((s, r) => s + r.value, 0) || 1
  let running = 0
  const abcAnalysis = abcSorted.slice(0, 40).map((row) => {
    running += row.value
    const share = (running / abcTotal) * 100
    let band = 'C'
    if (share <= 80) band = 'A'
    else if (share <= 95) band = 'B'
    return { ...row, share, band }
  })

  const warehouseSummary = groupSum(
    stockRows,
    (r) => r.StoreName || 'Store',
    (r) => num(r.AmtCLBase || r.AmtCL)
  )

  const invHeaders = (raw.invHeaders || []).filter((r) => Number(r.InvDocNo) > 0)
  const invByType = {}
  for (const doc of invHeaders) {
    const tt = String(doc.TTCode || '').toUpperCase() || 'UNK'
    if (!invByType[tt]) invByType[tt] = { count: 0, amount: 0 }
    invByType[tt].count += 1
    invByType[tt].amount += num(doc.xSumNetAmt)
  }

  const recentSp = [...spAll]
    .sort((a, b) => String(b.SPInvDate).localeCompare(String(a.SPInvDate)) || num(b.SPInvNo) - num(a.SPInvNo))
    .slice(0, 12)
    .map((r) => ({
      id: `sp-${r.SPInvNo}`,
      type: String(r.TTCode || '').toUpperCase(),
      ref: r.SPInvNoF || String(r.SPInvNo),
      party: r.GLCL4Name || '—',
      date: r.SPInvDate,
      amount: num(r.xAmtNet),
      status: r.IsPosted ? 'Posted' : r.IsLocked ? 'Locked' : 'Open',
      module: isSaleDoc(r) ? 'Sale' : isPurchaseDoc(r) ? 'Purchase' : 'SP',
    }))

  const recentVr = [...vouchers]
    .sort((a, b) => String(b.VrDate).localeCompare(String(a.VrDate)) || num(b.VrNo) - num(a.VrNo))
    .slice(0, 10)
    .map((r) => ({
      id: `vr-${r.TTCode}-${r.VrNo}`,
      type: String(r.TTCode || '').toUpperCase(),
      ref: r.VrNoF || String(r.VrNo),
      party: r.Remarks || '—',
      date: r.VrDate,
      amount: Math.max(num(r.AmtDR), num(r.AmtCR)),
      status: r.IsPosted ? 'Posted' : r.IsLocked ? 'Locked' : 'Open',
      module: 'Accounts',
    }))

  const timeline = [...recentSp, ...recentVr]
    .sort((a, b) => String(b.date).localeCompare(String(a.date)))
    .slice(0, 16)

  const avgOrderValue =
    saleInvoices.length > 0
      ? saleInvoices.reduce((s, r) => s + num(r.xAmtNet), 0) / saleInvoices.length
      : 0

  const customerSet = new Set(saleInvoices.map((r) => r.GLCL4Code).filter(Boolean))
  const vendorSet = new Set(purchaseInvoices.map((r) => r.GLCL4Code).filter(Boolean))

  const monthStart = `${today.slice(0, 7)}-01`
  const prevMonthEnd = addDays(monthStart, -1)
  const prevMonthStart = `${prevMonthEnd.slice(0, 7)}-01`
  const salesThisMonth = sales
    .filter((r) => inRange(r.SPInvDate, monthStart, today))
    .reduce((s, r) => s + saleAmt(r), 0)
  const salesPrevMonth = sales
    .filter((r) => inRange(r.SPInvDate, prevMonthStart, prevMonthEnd))
    .reduce((s, r) => s + saleAmt(r), 0)

  const purchaseThisMonth = purchases
    .filter((r) => inRange(r.SPInvDate, monthStart, today))
    .reduce((s, r) => s + purchaseAmt(r), 0)
  const purchasePrevMonth = purchases
    .filter((r) => inRange(r.SPInvDate, prevMonthStart, prevMonthEnd))
    .reduce((s, r) => s + purchaseAmt(r), 0)

  const currentRatio = payables > 0 ? (cashBalance + bankBalance + Math.abs(receivables)) / payables : 0
  const quickRatio = payables > 0 ? (cashBalance + bankBalance) / payables : 0
  const turnover =
    inventoryValue > 0 ? Math.abs(salesPeriod.ytd) / inventoryValue : 0

  const employees = raw.employees || []
  const stores = raw.stores || []

  return {
    meta: {
      today,
      dateFrom: raw.dateFrom || '',
      dateTo: raw.dateTo || '',
      generatedAt: new Date().toISOString(),
    },
    organization: {
      storeCount: stores.length,
      employeeCount: employees.length,
      customerCount: customerSet.size,
      vendorCount: vendorSet.size,
      openDocs:
        statusCounts(sales).open +
        statusCounts(purchases).open +
        statusCounts(vouchers).open,
    },
    sales: {
      period: salesPeriod,
      yesterday: salesYesterday,
      growthDay: growthPct(salesPeriod.today, salesYesterday),
      growthMonth: growthPct(salesThisMonth, salesPrevMonth),
      invoiceCount: saleInvoices.length,
      returnCount: saleReturns.length,
      status: statusCounts(sales),
      avgOrderValue,
      trendDaily: salesTrendDaily,
      trendMonthly: salesTrendMonthly,
      topCustomers,
      topProducts,
      topSalesmen,
      regional: shopHeat,
      cashVsCredit: {
        cash: saleInvoices.filter((r) => r.IsCash).reduce((s, r) => s + num(r.xAmtNet), 0),
        credit: saleInvoices.filter((r) => !r.IsCash).reduce((s, r) => s + num(r.xAmtNet), 0),
      },
    },
    purchase: {
      period: purchasePeriod,
      yesterday: purchaseYesterday,
      growthDay: growthPct(purchasePeriod.today, purchaseYesterday),
      growthMonth: growthPct(purchaseThisMonth, purchasePrevMonth),
      invoiceCount: purchaseInvoices.length,
      returnCount: purchaseReturns.length,
      status: statusCounts(purchases),
      trendDaily: purchaseTrendDaily,
      trendMonthly: purchaseTrendMonthly,
      topVendors,
      cashVsCredit: {
        cash: purchaseInvoices.filter((r) => r.IsCash).reduce((s, r) => s + num(r.xAmtNet), 0),
        credit: purchaseInvoices.filter((r) => !r.IsCash).reduce((s, r) => s + num(r.xAmtNet), 0),
      },
      grn: invByType.GRT || { count: 0, amount: 0 },
    },
    accounts: {
      cashBalance,
      bankBalance,
      cashPosition: cashBalance + bankBalance,
      receivables: Math.abs(receivables),
      payables,
      income,
      expense,
      profitLoss,
      assets,
      liabilities,
      capital,
      collectionsToday,
      paymentsToday,
      voucherByType,
      voucherStatus: statusCounts(vouchers),
      ratios: {
        current: currentRatio,
        quick: quickRatio,
        margin: income > 0 ? (profitLoss / income) * 100 : 0,
      },
      incomeExpenseSeries: [
        { name: 'Income', value: income },
        { name: 'Expense', value: expense },
      ],
      trialRows: tb.slice(0, 80),
    },
    inventory: {
      value: inventoryValue,
      itemCount: stockRows.length,
      lowStock,
      outOfStock,
      fastMoving,
      slowMoving,
      deadStock,
      abcAnalysis,
      warehouseSummary,
      byDocType: invByType,
      movement: {
        opening: invByType.OBN || { count: 0, amount: 0 },
        issue: invByType.MIN || { count: 0, amount: 0 },
        transfer: invByType.STS || { count: 0, amount: 0 },
        received: invByType.GRT || { count: 0, amount: 0 },
      },
      turnover,
      status: statusCounts(invHeaders),
    },
    activity: {
      recent: timeline,
      employees: employees.slice(0, 12).map((e) => ({
        name: e.EmpName || e.empName || '—',
        code: e.EmpCode || e.empCode,
        dept: e.DeptName || e.deptName || '',
        active: e.IsActive ?? e.isActive ?? true,
      })),
    },
  }
}

/**
 * Forecast helpers — linear projection from recent daily series (live data only).
 */
export function projectNextDays(series, days = 7) {
  const values = (series || []).map((p) => num(p.value))
  if (values.length < 2) {
    const last = values[0] || 0
    return Array.from({ length: days }, (_, i) => ({
      day: i + 1,
      value: last,
    }))
  }
  const n = values.length
  let sumX = 0
  let sumY = 0
  let sumXY = 0
  let sumXX = 0
  values.forEach((y, x) => {
    sumX += x
    sumY += y
    sumXY += x * y
    sumXX += x * x
  })
  const denom = n * sumXX - sumX * sumX || 1
  const slope = (n * sumXY - sumX * sumY) / denom
  const intercept = (sumY - slope * sumX) / n
  return Array.from({ length: days }, (_, i) => {
    const x = n + i
    return { day: i + 1, value: Math.max(0, intercept + slope * x) }
  })
}
