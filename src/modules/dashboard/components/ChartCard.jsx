import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts'
import { formatMoney } from '../utils/format'

const PALETTE = ['#0f6cbd', '#13a10e', '#c19c00', '#d13438', '#8764b8', '#038387', '#ca5010', '#69797e']

function moneyTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  return (
    <div className="erp-chart-tooltip">
      <div className="erp-chart-tooltip__label">{label}</div>
      {payload.map((p) => (
        <div key={p.dataKey} className="erp-chart-tooltip__row">
          <span style={{ color: p.color }}>{p.name || p.dataKey}</span>
          <strong>{formatMoney(p.value, { compact: true })}</strong>
        </div>
      ))}
    </div>
  )
}

export function ChartCard({ title, subtitle, children, actions }) {
  return (
    <section className="erp-panel">
      <header className="erp-panel__header">
        <div>
          <h3 className="erp-panel__title">{title}</h3>
          {subtitle ? <p className="erp-panel__subtitle">{subtitle}</p> : null}
        </div>
        {actions ? <div className="erp-panel__actions">{actions}</div> : null}
      </header>
      <div className="erp-panel__body">{children}</div>
    </section>
  )
}

export function AreaTrendChart({ data, dataKey = 'value', xKey = 'date', color = PALETTE[0], height = 220 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data || []} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id={`grad-${dataKey}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity={0.28} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--erp-grid)" />
        <XAxis dataKey={xKey} tick={{ fontSize: 11 }} stroke="var(--erp-axis)" />
        <YAxis tick={{ fontSize: 11 }} stroke="var(--erp-axis)" tickFormatter={(v) => formatMoney(v, { compact: true })} />
        <Tooltip content={moneyTooltip} />
        <Area type="monotone" dataKey={dataKey} stroke={color} fill={`url(#grad-${dataKey})`} strokeWidth={2} name="Amount" />
      </AreaChart>
    </ResponsiveContainer>
  )
}

export function BarTrendChart({ data, dataKey = 'value', xKey = 'name', color = PALETTE[1], height = 220, horizontal = false }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data || []} layout={horizontal ? 'vertical' : 'horizontal'} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--erp-grid)" />
        {horizontal ? (
          <>
            <XAxis type="number" tick={{ fontSize: 11 }} tickFormatter={(v) => formatMoney(v, { compact: true })} />
            <YAxis type="category" dataKey={xKey} width={90} tick={{ fontSize: 11 }} />
          </>
        ) : (
          <>
            <XAxis dataKey={xKey} tick={{ fontSize: 11 }} />
            <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => formatMoney(v, { compact: true })} />
          </>
        )}
        <Tooltip content={moneyTooltip} />
        <Bar dataKey={dataKey} fill={color} radius={[4, 4, 0, 0]} name="Amount" />
      </BarChart>
    </ResponsiveContainer>
  )
}

export function LineTrendChart({ data, series = [{ key: 'value', color: PALETTE[0], name: 'Value' }], xKey = 'date', height = 220 }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data || []} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="var(--erp-grid)" />
        <XAxis dataKey={xKey} tick={{ fontSize: 11 }} />
        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => formatMoney(v, { compact: true })} />
        <Tooltip content={moneyTooltip} />
        <Legend />
        {series.map((s) => (
          <Line key={s.key} type="monotone" dataKey={s.key} stroke={s.color} name={s.name} strokeWidth={2} dot={false} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  )
}

export function DonutChart({ data, height = 220, nameKey = 'name', valueKey = 'value' }) {
  const rows = (data || []).filter((d) => Number(d[valueKey]) > 0)
  return (
    <ResponsiveContainer width="100%" height={height}>
      <PieChart>
        <Pie
          data={rows}
          dataKey={valueKey}
          nameKey={nameKey}
          innerRadius={58}
          outerRadius={82}
          paddingAngle={2}
        >
          {rows.map((_, i) => (
            <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
          ))}
        </Pie>
        <Tooltip content={moneyTooltip} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}

export { PALETTE }
