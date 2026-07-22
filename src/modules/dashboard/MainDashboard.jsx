import { useMemo } from 'react'
import { useDashboardData } from '../../hooks/useDashboardData'
import { useAuth } from '../../context/AuthContext'
import { PageError } from '../../components/common/PageState'
import { ROUTES } from '../../constants/routes'
import { getVoucherRoutes } from '../../constants/voucherRegistry'
import { getSaleRoutes } from '../../constants/saleRegistry'
import { getPurchaseRoutes } from '../../constants/purchaseRegistry'
import { getInventoryStoreRoutes } from '../../constants/inventoryStoreRegistry'
import DashboardHeader from './components/DashboardHeader'
import DashboardSkeleton from './components/DashboardSkeleton'
import KpiCard from './components/KpiCard'
import { AreaTrendChart, BarTrendChart, ChartCard, DonutChart, LineTrendChart } from './components/ChartCard'
import DashTable from './components/DashTable'
import ActivityTimeline from './components/ActivityTimeline'
import AiInsightsPanel from './components/AiInsightsPanel'
import HealthScoreRing from './components/HealthScoreRing'
import QuickActionGrid from './components/QuickActionGrid'
import ProgressMeter from './components/ProgressMeter'
import { formatMoney } from './utils/format'
import './dashboard.css'

export default function MainDashboard() {
  const { displayName } = useAuth()
  const { data, loading, refreshing, error, fyName, refresh } = useDashboardData()

  const compareSeries = useMemo(() => {
    if (!data) return []
    const sales = data.sales.trendDaily || []
    const purchase = data.purchase.trendDaily || []
    return sales.map((s, i) => ({
      date: s.date.slice(5),
      sales: s.value,
      purchase: purchase[i]?.value || 0,
    }))
  }, [data])

  const quickActions = useMemo(
    () => [
      { label: 'New Sale', path: getSaleRoutes('SLECA').add, hint: 'Cash invoice' },
      { label: 'New Purchase', path: getPurchaseRoutes('PCHCA').add, hint: 'Cash invoice' },
      { label: 'Journal (AJV)', path: getVoucherRoutes('ajv').create, hint: 'GL entry' },
      { label: 'Cash Receipt', path: getVoucherRoutes('crv').create, hint: 'Collection' },
      { label: 'Bank Payment', path: getVoucherRoutes('bpv').create, hint: 'Payment' },
      { label: 'GRN', path: getInventoryStoreRoutes('GRT').add, hint: 'Goods received' },
      { label: 'Trial Balance', path: ROUTES.TRIAL_BALANCE_REPORT, hint: 'Accounts' },
      { label: 'Item Trial', path: ROUTES.ITEM_TRIAL_REPORT, hint: 'Stock' },
    ],
    []
  )

  if (loading && !data) return <DashboardSkeleton />
  if (error && !data) return <PageError message={error} onRetry={refresh} />
  if (!data) return null

  const { sales, purchase, accounts, inventory, organization, activity, ai } = data

  return (
    <div className="erp-dash page">
      <DashboardHeader
        title="Executive Dashboard"
        subtitle={`Welcome ${displayName || 'User'} — organization overview from live postings`}
        fyName={fyName}
        onRefresh={refresh}
        refreshing={refreshing}
      />

      <div className="erp-dash__hero">
        <section className="erp-panel erp-panel--health">
          <HealthScoreRing score={ai?.healthScore} label={ai?.healthLabel || 'Health'} />
          <div>
            <h2>Business health</h2>
            <p>{ai?.summary}</p>
            <div className="erp-chip-row">
              <span className="erp-chip">{organization.customerCount} customers</span>
              <span className="erp-chip">{organization.vendorCount} vendors</span>
              <span className="erp-chip">{organization.storeCount} stores</span>
              <span className="erp-chip">{organization.employeeCount} employees</span>
            </div>
          </div>
        </section>
        <section className="erp-panel">
          <h3 className="erp-panel__title">Quick actions</h3>
          <QuickActionGrid actions={quickActions} />
        </section>
      </div>

      <div className="erp-kpi-grid">
        <KpiCard label="Today sales" value={sales.period.today} trend={sales.growthDay} tone="accent" />
        <KpiCard label="Today purchase" value={purchase.period.today} trend={purchase.growthDay} />
        <KpiCard label="Cash position" value={accounts.cashPosition} hint="Cash + bank" tone="good" />
        <KpiCard label="Receivables" value={accounts.receivables} tone="warn" />
        <KpiCard label="Payables" value={accounts.payables} tone="warn" />
        <KpiCard label="Inventory value" value={inventory.value} />
        <KpiCard label="P&L snapshot" value={accounts.profitLoss} tone={accounts.profitLoss >= 0 ? 'good' : 'bad'} />
        <KpiCard label="Month sales" value={sales.period.month} trend={sales.growthMonth} />
      </div>

      <div className="erp-grid-2">
        <ChartCard title="Sales vs purchase (14 days)" subtitle="Daily net from SP documents">
          <LineTrendChart
            data={compareSeries}
            xKey="date"
            series={[
              { key: 'sales', name: 'Sales', color: '#0f6cbd' },
              { key: 'purchase', name: 'Purchase', color: '#ca5010' },
            ]}
          />
        </ChartCard>
        <ChartCard title="Cash vs credit sales" subtitle="Invoice mix this FY">
          <DonutChart
            data={[
              { name: 'Cash', value: sales.cashVsCredit.cash },
              { name: 'Credit', value: sales.cashVsCredit.credit },
            ]}
          />
        </ChartCard>
      </div>

      <div className="erp-grid-3">
        <ChartCard title="Top customers">
          <BarTrendChart data={sales.topCustomers.slice(0, 6)} horizontal color="#0f6cbd" />
        </ChartCard>
        <ChartCard title="Top vendors">
          <BarTrendChart data={purchase.topVendors.slice(0, 6)} horizontal color="#ca5010" />
        </ChartCard>
        <ChartCard title="Top selling products">
          <BarTrendChart data={sales.topProducts.slice(0, 6)} horizontal color="#13a10e" />
        </ChartCard>
      </div>

      <div className="erp-grid-2">
        <ChartCard title="Sales trend" subtitle="Last 14 days">
          <AreaTrendChart data={sales.trendDaily} />
        </ChartCard>
        <section className="erp-panel">
          <h3 className="erp-panel__title">Period comparison</h3>
          <ProgressMeter label={`Today ${formatMoney(sales.period.today, { compact: true })}`} value={sales.period.today} max={Math.max(sales.period.week, 1)} />
          <ProgressMeter label={`This week ${formatMoney(sales.period.week, { compact: true })}`} value={sales.period.week} max={Math.max(sales.period.month, 1)} tone="good" />
          <ProgressMeter label={`This month ${formatMoney(sales.period.month, { compact: true })}`} value={sales.period.month} max={Math.max(sales.period.ytd, 1)} tone="warn" />
          <div className="erp-mini-kpis">
            <div><span>YTD sales</span><strong>{formatMoney(sales.period.ytd, { compact: true })}</strong></div>
            <div><span>YTD purchase</span><strong>{formatMoney(purchase.period.ytd, { compact: true })}</strong></div>
            <div><span>Open docs</span><strong>{organization.openDocs}</strong></div>
            <div><span>Low stock</span><strong>{inventory.lowStock.length}</strong></div>
          </div>
        </section>
      </div>

      <div className="erp-grid-2">
        <ChartCard title="Low stock items">
          <DashTable
            columns={[
              { key: 'IMCL4Name', label: 'Item' },
              { key: 'QtyCL', label: 'Qty', type: 'number', align: 'right' },
              { key: 'StoreName', label: 'Store' },
            ]}
            rows={inventory.lowStock}
            empty="No low-stock items from item trial."
          />
        </ChartCard>
        <ChartCard title="Out of stock">
          <DashTable
            columns={[
              { key: 'IMCL4Name', label: 'Item' },
              { key: 'QtyCL', label: 'Qty', type: 'number', align: 'right' },
              { key: 'StoreName', label: 'Store' },
            ]}
            rows={inventory.outOfStock}
            empty="No out-of-stock items."
          />
        </ChartCard>
      </div>

      <div className="erp-grid-2">
        <ChartCard title="Recent transactions">
          <ActivityTimeline items={activity.recent} />
        </ChartCard>
        <ChartCard title="Employee directory snapshot">
          <DashTable
            columns={[
              { key: 'name', label: 'Employee' },
              { key: 'dept', label: 'Department' },
              {
                key: 'active',
                label: 'Status',
                render: (v) => (v ? 'Active' : 'Inactive'),
              },
            ]}
            rows={activity.employees}
            empty="No employees returned from setup."
          />
        </ChartCard>
      </div>

      <AiInsightsPanel ai={ai} />
    </div>
  )
}
