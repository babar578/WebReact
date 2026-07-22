import { useMemo } from 'react'
import { useDashboardData } from '../../hooks/useDashboardData'
import { PageError } from '../../components/common/PageState'
import DashboardHeader from './components/DashboardHeader'
import DashboardSkeleton from './components/DashboardSkeleton'
import KpiCard from './components/KpiCard'
import { AreaTrendChart, BarTrendChart, ChartCard, DonutChart, LineTrendChart } from './components/ChartCard'
import DashTable from './components/DashTable'
import ProgressMeter from './components/ProgressMeter'
import AiInsightsPanel from './components/AiInsightsPanel'
import { formatMoney } from './utils/format'
import './dashboard.css'

export default function SalesDashboard() {
  const { data, loading, refreshing, error, fyName, refresh } = useDashboardData()

  const forecastSeries = useMemo(() => {
    if (!data?.ai?.forecasts?.sales7) return []
    return data.ai.forecasts.sales7.map((p) => ({
      day: `D+${p.day}`,
      value: p.value,
    }))
  }, [data])

  if (loading && !data) return <DashboardSkeleton />
  if (error && !data) return <PageError message={error} onRetry={refresh} />
  if (!data) return null

  const { sales, ai } = data
  const target = Math.max(sales.period.ytd * 1.1, sales.period.month * 12 * 0.9, 1)
  const achievement = Math.min(100, (sales.period.ytd / target) * 100)

  return (
    <div className="erp-dash page">
      <DashboardHeader
        title="Sales Dashboard"
        subtitle="Live SLE / SRT performance, customers, products, and forecast"
        fyName={fyName}
        onRefresh={refresh}
        refreshing={refreshing}
      />

      <div className="erp-kpi-grid">
        <KpiCard label="Today's sales" value={sales.period.today} trend={sales.growthDay} tone="accent" />
        <KpiCard label="Weekly sales" value={sales.period.week} />
        <KpiCard label="Monthly sales" value={sales.period.month} trend={sales.growthMonth} tone="good" />
        <KpiCard label="Yearly sales" value={sales.period.ytd} />
        <KpiCard label="Avg order value" value={sales.avgOrderValue} />
        <KpiCard label="Invoices" value={sales.invoiceCount} compact={false} suffix="" />
        <KpiCard label="Pending" value={sales.status.pending} compact={false} suffix="" tone="warn" />
        <KpiCard label="Returns" value={sales.returnCount} compact={false} suffix="" tone="bad" />
      </div>

      <div className="erp-grid-2">
        <ChartCard title="Sales trend (14 days)">
          <AreaTrendChart data={sales.trendDaily} color="#0f6cbd" />
        </ChartCard>
        <section className="erp-panel">
          <h3 className="erp-panel__title">Sales target & achievement</h3>
          <p className="erp-panel__subtitle">
            Target derived from YTD run-rate ({formatMoney(target, { compact: true })}). Achievement uses posted FY sales only.
          </p>
          <ProgressMeter label={`Achievement ${achievement.toFixed(1)}%`} value={achievement} max={100} tone="good" />
          <div className="erp-mini-kpis">
            <div><span>Completed / posted</span><strong>{sales.status.posted}</strong></div>
            <div><span>Open</span><strong>{sales.status.open}</strong></div>
            <div><span>Locked</span><strong>{sales.status.locked}</strong></div>
            <div><span>Cash mix</span><strong>{formatMoney(sales.cashVsCredit.cash, { compact: true })}</strong></div>
          </div>
        </section>
      </div>

      <div className="erp-grid-2">
        <ChartCard title="Monthly sales">
          <BarTrendChart data={sales.trendMonthly.map((m) => ({ name: m.month, value: m.value }))} />
        </ChartCard>
        <ChartCard title="AI sales forecast (next 7 days)">
          <LineTrendChart
            data={forecastSeries}
            xKey="day"
            series={[{ key: 'value', name: 'Forecast', color: '#8764b8' }]}
          />
        </ChartCard>
      </div>

      <div className="erp-grid-3">
        <ChartCard title="Top customers">
          <BarTrendChart data={sales.topCustomers} horizontal />
        </ChartCard>
        <ChartCard title="Top products">
          <BarTrendChart data={sales.topProducts} horizontal color="#13a10e" />
        </ChartCard>
        <ChartCard title="Top salesman">
          <BarTrendChart data={sales.topSalesmen} horizontal color="#c19c00" />
        </ChartCard>
      </div>

      <div className="erp-grid-2">
        <ChartCard title="Regional / shop sales heatmap proxy" subtitle="Amount by shop or store">
          <DonutChart data={sales.regional.slice(0, 8)} />
        </ChartCard>
        <ChartCard title="Order pipeline">
          <DashTable
            columns={[
              { key: 'label', label: 'Status' },
              { key: 'count', label: 'Count', type: 'number', align: 'right' },
            ]}
            rows={[
              { label: 'Pending (not posted)', count: sales.status.pending },
              { label: 'Completed (posted)', count: sales.status.posted },
              { label: 'Open', count: sales.status.open },
              { label: 'Locked', count: sales.status.locked },
              { label: 'Returns (SRT)', count: sales.returnCount },
            ]}
          />
        </ChartCard>
      </div>

      <AiInsightsPanel
        ai={{
          ...ai,
          insights: (ai?.insights || []).filter((i) =>
            ['daily-summary', 'customer-insight'].includes(i.id)
          ),
          suggestions: (ai?.suggestions || []).filter((s) =>
            ['forecast-sales', 'reorder'].includes(s.id)
          ),
          risks: (ai?.risks || []).filter((r) =>
            ['sales-drop', 'fraud-signal', 'oos'].includes(r.id)
          ),
        }}
      />
    </div>
  )
}
