/**
 * AI-style business insights derived only from live aggregated ERP metrics.
 * Heuristic intelligence layer — no external LLM, no fabricated figures.
 */

import { formatMoney, formatPct } from './format'
import { projectNextDays } from './aggregators'

function scoreClamp(n) {
  return Math.max(0, Math.min(100, Math.round(n)))
}

/**
 * @param {ReturnType<import('./aggregators').buildDashboardBundle>} data
 */
export function buildAiInsights(data) {
  if (!data) return null

  const { sales, purchase, accounts, inventory, organization, meta } = data
  const insights = []
  const risks = []
  const suggestions = []
  const notifications = []

  const salesForecast = projectNextDays(sales.trendDaily, 7)
  const purchaseForecast = projectNextDays(purchase.trendDaily, 7)
  const forecastSales7 = salesForecast.reduce((s, p) => s + p.value, 0)
  const forecastPurchase7 = purchaseForecast.reduce((s, p) => s + p.value, 0)
  const expenseDaily = accounts.expense / Math.max(1, 30)
  const revenueDaily = Math.max(sales.period.month / Math.max(1, Number(meta.today?.slice(-2) || 1)), 0)

  let health = 55
  if (sales.growthMonth > 0) health += 8
  if (sales.growthMonth > 10) health += 5
  if (accounts.profitLoss > 0) health += 10
  else health -= 12
  if (accounts.cashPosition > 0) health += 6
  if (accounts.ratios.current >= 1.2) health += 6
  else if (accounts.ratios.current < 0.8) health -= 10
  if (inventory.outOfStock.length > 5) health -= 8
  if (inventory.lowStock.length > 8) health -= 5
  if (accounts.payables > accounts.cashPosition * 2) health -= 8
  if (sales.period.today > 0) health += 4
  health = scoreClamp(health)

  insights.push({
    id: 'daily-summary',
    tone: 'info',
    title: "Today's business summary",
    text: `Sales ${formatMoney(sales.period.today, { compact: true })} · Purchases ${formatMoney(purchase.period.today, { compact: true })} · Collections ${formatMoney(accounts.collectionsToday, { compact: true })} · Payments ${formatMoney(accounts.paymentsToday, { compact: true })}.`,
  })

  insights.push({
    id: 'financial-pulse',
    tone: accounts.profitLoss >= 0 ? 'positive' : 'warning',
    title: 'Financial pulse',
    text: `Cash & bank ${formatMoney(accounts.cashPosition, { compact: true })}. Receivables ${formatMoney(accounts.receivables, { compact: true })}, payables ${formatMoney(accounts.payables, { compact: true })}. P&L snapshot ${formatMoney(accounts.profitLoss, { compact: true })}.`,
  })

  if (sales.topCustomers[0]) {
    insights.push({
      id: 'customer-insight',
      tone: 'info',
      title: 'Customer concentration',
      text: `${sales.topCustomers[0].name} leads sales at ${formatMoney(sales.topCustomers[0].value, { compact: true })} across ${organization.customerCount} active customers.`,
    })
  }

  if (purchase.topVendors[0]) {
    insights.push({
      id: 'supplier-insight',
      tone: 'info',
      title: 'Supplier insight',
      text: `Top supplier ${purchase.topVendors[0].name} at ${formatMoney(purchase.topVendors[0].value, { compact: true })}. Track lead-time and return rate on pending POs (${purchase.status.pending}).`,
    })
  }

  if (inventory.lowStock.length) {
    risks.push({
      id: 'low-stock',
      severity: 'medium',
      title: 'Low stock risk',
      text: `${inventory.lowStock.length} SKUs near reorder. Example: ${inventory.lowStock[0]?.IMCL4Name || 'item'} (${inventory.lowStock[0]?.QtyCL ?? 0}).`,
    })
    suggestions.push({
      id: 'reorder',
      title: 'Purchase recommendation',
      text: `Raise purchase orders for ${Math.min(5, inventory.lowStock.length)} low-stock items before fulfilment gaps appear.`,
    })
  }

  if (inventory.outOfStock.length) {
    risks.push({
      id: 'oos',
      severity: 'high',
      title: 'Out of stock',
      text: `${inventory.outOfStock.length} items at zero qty. Sales continuity at risk on those SKUs.`,
    })
  }

  if (accounts.receivables > accounts.cashPosition * 1.5) {
    risks.push({
      id: 'ar-risk',
      severity: 'medium',
      title: 'Receivables pressure',
      text: `Outstanding AR ${formatMoney(accounts.receivables, { compact: true })} exceeds liquid cash cushion. Prioritize collections (CRV/BRV).`,
    })
  }

  if (accounts.payables > accounts.cashPosition) {
    risks.push({
      id: 'ap-risk',
      severity: 'medium',
      title: 'Payables coverage',
      text: `Payables ${formatMoney(accounts.payables, { compact: true })} exceed cash position. Sequence BPV/CPV carefully.`,
    })
  }

  if (sales.growthMonth < -10) {
    risks.push({
      id: 'sales-drop',
      severity: 'high',
      title: 'Sales contraction',
      text: `Month-over-month sales change ${formatPct(sales.growthMonth)}. Review top products and salesman coverage.`,
    })
  }

  const unusualReturns =
    sales.returnCount > 0 && sales.invoiceCount > 0 && sales.returnCount / sales.invoiceCount > 0.2
  if (unusualReturns) {
    risks.push({
      id: 'fraud-signal',
      severity: 'low',
      title: 'Return anomaly indicator',
      text: `Sales returns are ${formatPct((sales.returnCount / Math.max(1, sales.invoiceCount)) * 100)} of invoice count — review SRT documents for exceptions.`,
    })
  }

  suggestions.push({
    id: 'forecast-sales',
    title: 'AI sales forecast (7d)',
    text: `Projected sales ~${formatMoney(forecastSales7, { compact: true })} based on the last 14 trading days.`,
  })
  suggestions.push({
    id: 'forecast-purchase',
    title: 'AI purchase forecast (7d)',
    text: `Projected purchases ~${formatMoney(forecastPurchase7, { compact: true })} to sustain current velocity.`,
  })
  suggestions.push({
    id: 'forecast-expense',
    title: 'AI expense run-rate',
    text: `FY expense implies ~${formatMoney(expenseDaily, { compact: true })}/day. Revenue run-rate ~${formatMoney(revenueDaily, { compact: true })}/day this month.`,
  })

  if (inventory.deadStock.length) {
    suggestions.push({
      id: 'inv-opt',
      title: 'Inventory optimization',
      text: `${inventory.deadStock.length} dead-stock SKUs detected (qty on hand, no movement). Consider promotions or transfers.`,
    })
  }

  if (organization.openDocs > 0) {
    notifications.push({
      id: 'open-docs',
      level: 'warn',
      text: `${organization.openDocs} documents still open (not posted). Clear operational backlog.`,
    })
  }
  if (sales.period.today === 0) {
    notifications.push({
      id: 'no-sales',
      level: 'info',
      text: 'No sales posted for today yet.',
    })
  }
  if (accounts.collectionsToday > 0) {
    notifications.push({
      id: 'collections',
      level: 'success',
      text: `Collections recorded today: ${formatMoney(accounts.collectionsToday, { compact: true })}.`,
    })
  }

  return {
    healthScore: health,
    healthLabel:
      health >= 80 ? 'Excellent' : health >= 65 ? 'Healthy' : health >= 45 ? 'Watch' : 'Critical',
    summary: insights[0]?.text || '',
    insights,
    risks,
    suggestions,
    notifications,
    forecasts: {
      sales7: salesForecast,
      purchase7: purchaseForecast,
      sales7Total: forecastSales7,
      purchase7Total: forecastPurchase7,
      revenueDaily,
      expenseDaily,
    },
  }
}
