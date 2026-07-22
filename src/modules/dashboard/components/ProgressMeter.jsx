export default function ProgressMeter({ label, value, max = 100, tone = 'primary' }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (Number(value) / max) * 100)) : 0
  return (
    <div className="erp-progress">
      <div className="erp-progress__meta">
        <span>{label}</span>
        <strong>{Math.round(pct)}%</strong>
      </div>
      <div className="erp-progress__track" aria-hidden>
        <div className={`erp-progress__fill erp-progress__fill--${tone}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
