import { useMemo } from 'react'
import { useDashboardData } from '../../hooks/useDashboardData'
import { PageError } from '../../components/common/PageState'
import DashboardHeader from './components/DashboardHeader'
import DashboardSkeleton from './components/DashboardSkeleton'
import KpiCard from './components/KpiCard'
import { AreaTrendChart, BarTrendChart, ChartCard, DonutChart, LineTrendChart } from './components/ChartCard'
import DashTable from './components/DashTable'
import AiInsightsPanel from './components/AiInsightsPanel'
import { formatMoney } from './utils/format'
import './dashboard.css'

export default function PurchaseDashboard() {
  const { data, loading, refreshing, error, fyName, refresh } = useDashboardData()

  const forecastSeries = useMemo(() => {
    if (!data?.ai?.forecasts?.purchase7) return []
    return data.ai.forecasts.purchase7.map((p) => ({
      day: `D+${p.day}`,
      value: p.value,
    }))
  }, [data])

  if (loading && !data) return <DashboardSkeleton />
  if (error && !data) return <PageError message={error} onRetry={refresh} />
  if (!data) return null

  const { purchase, ai } = data

  return (
    <div className="erp-dash page">
      <DashboardHeader
        title="Purchase Dashboard"
        subtitle="Live PCH / PRT procurement, suppliers, GRN, and cost trends"
        fyName={fyName}
        onRefresh={refresh}
        refreshing={refreshing}
      />

      <div className="erp-kpi-grid">
        <KpiCard label="Purchase today" value={purchase.period.today} trend={purchase.growthDay} tone="accent" />
        <KpiCard label="Weekly purchase" value={purchase.period.week} />
        <KpiCard label="Monthly purchase" value={purchase.period.month} trend={purchase.growthMonth} />
        <KpiCard label="Yearly purchase" value={purchase.period.ytd} />
        <KpiCard label="Pending POs" value={purchase.status.pending} compact={false} suffix="" tone="warn" />
        <KpiCard label="Posted" value={purchase.status.posted} compact={false} suffix="" tone="good" />
        <KpiCard label="Returns" value={purchase.returnCount} compact={false} suffix="" />
        <KpiCard label="GRN docs" value={purchase.grn.count} compact={false} suffix="" hint={formatMoney(purchase.grn.amount, { compact: true })} />
      </div>

      <div className="erp-grid-2">
        <ChartCard title="Purchase trend (14 days)">
          <AreaTrendChart data={purchase.trendDaily} color="#ca5010" />
        </ChartCard>
        <ChartCard title="AI purchase forecast (7 days)">
          <LineTrendChart
            data={forecastSeries}
            xKey="day"
            series={[{ key: 'value', name: 'Forecast', color: '#ca5010' }]}
          />
        </ChartCard>
      </div>

      <div className="erp-grid-2">
        <ChartCard title="Monthly purchase comparison">
          <BarTrendChart
            data={purchase.trendMonthly.map((m) => ({ name: m.month, value: m.value }))}
            color="#ca5010"
          />
        </ChartCard>
        <ChartCard title="Cash vs credit purchase">
          <DonutChart
            data={[
              { name: 'Cash', value: purchase.cashVsCredit.cash },
              { name: 'Credit', value: purchase.cashVsCredit.credit },
            ]}
          />
        </ChartCard>
      </div>

      <div className="erp-grid-2">
        <ChartCard title="Top suppliers / vendor analysis">
          <BarTrendChart data={purchase.topVendors} horizontal color="#ca5010" />
        </ChartCard>
        <ChartCard title="Supplier performance snapshot">
          <DashTable
            columns={[
              { key: 'name', label: 'Supplier' },
              { key: 'value', label: 'Purchase', type: 'money', align: 'right' },
            ]}
            rows={purchase.topVendors}
            empty="No purchase invoices in this FY."
          />
        </ChartCard>
      </div>

      <div className="erp-grid-3">
        <KpiCard label="Purchase cost (YTD)" value={purchase.period.ytd} />
        <KpiCard label="GRN amount" value={purchase.grn.amount} hint="Goods received docs" />
        <KpiCard
          label="Lead-time proxy"
          value={purchase.status.pending}
          compact={false}
          suffix=" open"
          hint="Pending/unposted purchase docs awaiting completion"
        />
      </div>

      <AiInsightsPanel
        ai={{
          ...ai,
          insights: (ai?.insights || []).filter((i) =>
            ['supplier-insight', 'daily-summary'].includes(i.id)
          ),
          suggestions: (ai?.suggestions || []).filter((s) =>
            ['forecast-purchase', 'reorder'].includes(s.id)
          ),
          risks: (ai?.risks || []).filter((r) => ['ap-risk', 'low-stock', 'oos'].includes(r.id)),
        }}
      />
    </div>
  )
}
