import { formatMoney, formatPct } from '../utils/format'

/**
 * KPI tile — Dynamics/Odoo-style metric card with optional trend.
 */
export default function KpiCard({
  label,
  value,
  hint,
  trend,
  tone = 'neutral',
  compact = true,
  prefix = '',
  suffix = '',
  format = 'money',
  digits = 0,
  loading = false,
}) {
  let display = value ?? '—'
  if (typeof value === 'number') {
    if (format === 'number') {
      display = `${prefix}${value.toLocaleString(undefined, {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
      })}${suffix}`
    } else {
      display = `${prefix}${formatMoney(value, { compact, digits })}${suffix}`
    }
  }

  return (
    <article className={`erp-kpi erp-kpi--${tone}${loading ? ' erp-kpi--loading' : ''}`}>
      <div className="erp-kpi__label">{label}</div>
      <div className="erp-kpi__value">{loading ? '—' : display}</div>
      {(hint || trend != null) && (
        <div className="erp-kpi__footer">
          {trend != null && Number.isFinite(Number(trend)) && (
            <span
              className={`erp-trend ${Number(trend) >= 0 ? 'erp-trend--up' : 'erp-trend--down'}`}
            >
              {Number(trend) >= 0 ? '▲' : '▼'} {formatPct(Math.abs(Number(trend)))}
            </span>
          )}
          {hint ? <span className="erp-kpi__hint">{hint}</span> : null}
        </div>
      )}
    </article>
  )
}
