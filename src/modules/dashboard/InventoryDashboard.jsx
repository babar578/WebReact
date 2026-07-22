import { useDashboardData } from '../../hooks/useDashboardData'
import { PageError } from '../../components/common/PageState'
import DashboardHeader from './components/DashboardHeader'
import DashboardSkeleton from './components/DashboardSkeleton'
import KpiCard from './components/KpiCard'
import { BarTrendChart, ChartCard, DonutChart } from './components/ChartCard'
import DashTable from './components/DashTable'
import ProgressMeter from './components/ProgressMeter'
import AiInsightsPanel from './components/AiInsightsPanel'
import { formatMoney } from './utils/format'
import './dashboard.css'

export default function InventoryDashboard() {
  const { data, loading, refreshing, error, fyName, refresh } = useDashboardData()

  if (loading && !data) return <DashboardSkeleton />
  if (error && !data) return <PageError message={error} onRetry={refresh} />
  if (!data) return null

  const { inventory, ai } = data
  const movementDonut = [
    { name: 'Opening (OBN)', value: inventory.movement.opening.amount || inventory.movement.opening.count },
    { name: 'Issue (MIN)', value: inventory.movement.issue.amount || inventory.movement.issue.count },
    { name: 'Transfer (STS)', value: inventory.movement.transfer.amount || inventory.movement.transfer.count },
    { name: 'Received (GRT)', value: inventory.movement.received.amount || inventory.movement.received.count },
  ]

  return (
    <div className="erp-dash page">
      <DashboardHeader
        title="Inventory Dashboard"
        subtitle="Stock value, warehouse health, movement, ABC, and reorder signals"
        fyName={fyName}
        onRefresh={refresh}
        refreshing={refreshing}
      />

      <div className="erp-kpi-grid">
        <KpiCard label="Inventory value" value={inventory.value} tone="accent" />
        <KpiCard label="SKU count" value={inventory.itemCount} compact={false} suffix="" />
        <KpiCard label="Low stock" value={inventory.lowStock.length} compact={false} suffix="" tone="warn" />
        <KpiCard label="Out of stock" value={inventory.outOfStock.length} compact={false} suffix="" tone="bad" />
        <KpiCard label="Dead stock" value={inventory.deadStock.length} compact={false} suffix="" />
        <KpiCard
          label="Turnover"
          value={inventory.turnover}
          format="number"
          digits={2}
          suffix="x"
          hint="Sales / stock value"
        />
        <KpiCard label="Goods received" value={inventory.movement.received.count} compact={false} suffix=" docs" />
        <KpiCard label="Material issue" value={inventory.movement.issue.count} compact={false} suffix=" docs" />
      </div>

      <div className="erp-grid-2">
        <ChartCard title="Warehouse summary" subtitle="Closing value by store (item trial)">
          <BarTrendChart data={inventory.warehouseSummary} horizontal color="#038387" />
        </ChartCard>
        <ChartCard title="Stock movement documents">
          <DonutChart data={movementDonut} />
        </ChartCard>
      </div>

      <div className="erp-grid-2">
        <ChartCard title="Fast moving items">
          <DashTable
            columns={[
              { key: 'IMCL4Name', label: 'Item' },
              { key: 'QtyR', label: 'In', type: 'number', align: 'right' },
              { key: 'QtyI', label: 'Out', type: 'number', align: 'right' },
              { key: 'QtyCL', label: 'Closing', type: 'number', align: 'right' },
            ]}
            rows={inventory.fastMoving}
          />
        </ChartCard>
        <ChartCard title="Slow moving items">
          <DashTable
            columns={[
              { key: 'IMCL4Name', label: 'Item' },
              { key: 'QtyR', label: 'In', type: 'number', align: 'right' },
              { key: 'QtyI', label: 'Out', type: 'number', align: 'right' },
              { key: 'QtyCL', label: 'Closing', type: 'number', align: 'right' },
            ]}
            rows={inventory.slowMoving}
          />
        </ChartCard>
      </div>

      <div className="erp-grid-2">
        <ChartCard title="Low stock / reorder suggestions">
          <DashTable
            columns={[
              { key: 'IMCL4Name', label: 'Item' },
              { key: 'QtyCL', label: 'Qty', type: 'number', align: 'right' },
              { key: 'StoreName', label: 'Store' },
              {
                key: 'suggest',
                label: 'Suggestion',
                render: (_, row) => `Reorder ≥ ${Math.max(20, Math.ceil(Number(row.QtyCL) || 0) + 15)}`,
              },
            ]}
            rows={inventory.lowStock}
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
          />
        </ChartCard>
      </div>

      <div className="erp-grid-2">
        <ChartCard title="Dead stock">
          <DashTable
            columns={[
              { key: 'IMCL4Name', label: 'Item' },
              { key: 'QtyCL', label: 'Qty', type: 'number', align: 'right' },
              { key: 'AmtCL', label: 'Value', type: 'money', align: 'right' },
            ]}
            rows={inventory.deadStock}
          />
        </ChartCard>
        <section className="erp-panel">
          <h3 className="erp-panel__title">ABC analysis</h3>
          <p className="erp-panel__subtitle">Value concentration from item trial closing amounts.</p>
          <ProgressMeter
            label={`A items ${inventory.abcAnalysis.filter((r) => r.band === 'A').length}`}
            value={inventory.abcAnalysis.filter((r) => r.band === 'A').length}
            max={Math.max(inventory.abcAnalysis.length, 1)}
          />
          <ProgressMeter
            label={`B items ${inventory.abcAnalysis.filter((r) => r.band === 'B').length}`}
            value={inventory.abcAnalysis.filter((r) => r.band === 'B').length}
            max={Math.max(inventory.abcAnalysis.length, 1)}
            tone="warn"
          />
          <ProgressMeter
            label={`C items ${inventory.abcAnalysis.filter((r) => r.band === 'C').length}`}
            value={inventory.abcAnalysis.filter((r) => r.band === 'C').length}
            max={Math.max(inventory.abcAnalysis.length, 1)}
            tone="bad"
          />
          <DashTable
            columns={[
              { key: 'name', label: 'Item' },
              { key: 'band', label: 'ABC' },
              { key: 'value', label: 'Value', type: 'money', align: 'right' },
            ]}
            rows={inventory.abcAnalysis.slice(0, 12)}
            maxHeight={240}
          />
        </section>
      </div>

      <div className="erp-kpi-grid erp-kpi-grid--4">
        <KpiCard label="Opening balance docs" value={inventory.movement.opening.count} compact={false} suffix="" />
        <KpiCard label="Transfers" value={inventory.movement.transfer.count} compact={false} suffix="" />
        <KpiCard label="Open inv docs" value={inventory.status.open} compact={false} suffix="" />
        <KpiCard label="Inventory value" value={inventory.value} hint={`Turnover ${inventory.turnover.toFixed(2)}x`} />
      </div>

      <p className="erp-footnote">
        Stock valuations use Item Trial for store #{data.storeCodeUsed || '—'} ({formatMoney(inventory.value, { compact: true })}).
        Document counts use OBN / MIN / STS / GRT headers for the active FY.
      </p>

      <AiInsightsPanel
        ai={{
          ...ai,
          insights: (ai?.insights || []).filter((i) =>
            ['daily-summary', 'financial-pulse'].includes(i.id)
          ),
          suggestions: (ai?.suggestions || []).filter((s) =>
            ['reorder', 'inv-opt', 'forecast-purchase'].includes(s.id)
          ),
          risks: (ai?.risks || []).filter((r) => ['low-stock', 'oos'].includes(r.id)),
        }}
      />
    </div>
  )
}
