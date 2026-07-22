import { useDashboardData } from '../../hooks/useDashboardData'
import { PageError } from '../../components/common/PageState'
import DashboardHeader from './components/DashboardHeader'
import DashboardSkeleton from './components/DashboardSkeleton'
import KpiCard from './components/KpiCard'
import { BarTrendChart, ChartCard, DonutChart } from './components/ChartCard'
import DashTable from './components/DashTable'
import AiInsightsPanel from './components/AiInsightsPanel'
import ProgressMeter from './components/ProgressMeter'
import { formatMoney, formatPct } from './utils/format'
import './dashboard.css'

export default function AccountsDashboard() {
  const { data, loading, refreshing, error, fyName, refresh } = useDashboardData()

  if (loading && !data) return <DashboardSkeleton />
  if (error && !data) return <PageError message={error} onRetry={refresh} />
  if (!data) return null

  const { accounts, ai } = data
  const voucherRows = Object.entries(accounts.voucherByType || {}).map(([name, v]) => ({
    name,
    count: v.count,
    value: Math.max(v.debit, v.credit),
    debit: v.debit,
    credit: v.credit,
  }))

  return (
    <div className="erp-dash page">
      <DashboardHeader
        title="Accounts Dashboard"
        subtitle="Cash, bank, P&L, vouchers, and trial-balance driven ratios"
        fyName={fyName}
        onRefresh={refresh}
        refreshing={refreshing}
      />

      <div className="erp-kpi-grid">
        <KpiCard label="Cash balance" value={accounts.cashBalance} tone="good" />
        <KpiCard label="Bank balance" value={accounts.bankBalance} tone="accent" />
        <KpiCard label="Cash position" value={accounts.cashPosition} />
        <KpiCard label="Receivables" value={accounts.receivables} tone="warn" />
        <KpiCard label="Payables" value={accounts.payables} tone="warn" />
        <KpiCard label="Income" value={accounts.income} tone="good" />
        <KpiCard label="Expense" value={accounts.expense} tone="bad" />
        <KpiCard label="P&L snapshot" value={accounts.profitLoss} tone={accounts.profitLoss >= 0 ? 'good' : 'bad'} />
      </div>

      <div className="erp-grid-2">
        <ChartCard title="Income vs expense" subtitle="From trial balance Level-1 types">
          <DonutChart data={accounts.incomeExpenseSeries} />
        </ChartCard>
        <section className="erp-panel">
          <h3 className="erp-panel__title">Financial ratios</h3>
          <ProgressMeter label={`Current ratio ${accounts.ratios.current.toFixed(2)}`} value={accounts.ratios.current} max={3} />
          <ProgressMeter label={`Quick ratio ${accounts.ratios.quick.toFixed(2)}`} value={accounts.ratios.quick} max={2} tone="good" />
          <ProgressMeter label={`Margin ${formatPct(accounts.ratios.margin)}`} value={Math.abs(accounts.ratios.margin)} max={100} tone="warn" />
          <div className="erp-mini-kpis">
            <div><span>Assets</span><strong>{formatMoney(accounts.assets, { compact: true })}</strong></div>
            <div><span>Liabilities</span><strong>{formatMoney(accounts.liabilities, { compact: true })}</strong></div>
            <div><span>Capital</span><strong>{formatMoney(accounts.capital, { compact: true })}</strong></div>
            <div><span>Vouchers</span><strong>{accounts.voucherStatus.total}</strong></div>
          </div>
        </section>
      </div>

      <div className="erp-kpi-grid erp-kpi-grid--4">
        <KpiCard label="Daily collections" value={accounts.collectionsToday} hint="CRV + BRV today" tone="good" />
        <KpiCard label="Payments today" value={accounts.paymentsToday} hint="CPV + BPV today" />
        <KpiCard label="Open vouchers" value={accounts.voucherStatus.open} compact={false} suffix="" />
        <KpiCard label="Posted vouchers" value={accounts.voucherStatus.posted} compact={false} suffix="" />
      </div>

      <div className="erp-grid-2">
        <ChartCard title="Voucher statistics" subtitle="Count by TTCode">
          <BarTrendChart
            data={voucherRows.map((r) => ({ name: r.name, value: r.count }))}
            color="#8764b8"
          />
        </ChartCard>
        <ChartCard title="Payment / receipt amounts">
          <BarTrendChart
            data={voucherRows.map((r) => ({ name: r.name, value: r.value }))}
            color="#038387"
          />
        </ChartCard>
      </div>

      <ChartCard title="Ledger / trial balance snapshot" subtitle="Top accounts by closing balance">
        <DashTable
          columns={[
            { key: 'GLCL4Abbr', label: 'Abbr' },
            { key: 'GLCL4Name', label: 'Account' },
            { key: 'GLCL3Type', label: 'Type' },
            { key: 'GLCL1Type', label: 'Class' },
            { key: 'AmtDRBase', label: 'Debit', type: 'money', align: 'right' },
            { key: 'AmtCRBase', label: 'Credit', type: 'money', align: 'right' },
            { key: 'AmtCLBase', label: 'Closing', type: 'money', align: 'right' },
          ]}
          rows={[...accounts.trialRows]
            .sort((a, b) => Math.abs(Number(b.AmtCLBase) || 0) - Math.abs(Number(a.AmtCLBase) || 0))
            .slice(0, 25)}
          empty="Trial balance returned no rows for this FY."
          maxHeight={420}
        />
      </ChartCard>

      <AiInsightsPanel
        ai={{
          ...ai,
          insights: (ai?.insights || []).filter((i) =>
            ['daily-summary', 'financial-pulse', 'customer-insight', 'supplier-insight'].includes(i.id)
          ),
          suggestions: (ai?.suggestions || []).filter((s) =>
            ['forecast-expense', 'forecast-sales'].includes(s.id)
          ),
        }}
      />
    </div>
  )
}
