export default function HealthScoreRing({ score = 0, label = 'Health' }) {
  const clamped = Math.max(0, Math.min(100, Number(score) || 0))
  const tone = clamped >= 80 ? 'good' : clamped >= 65 ? 'ok' : clamped >= 45 ? 'watch' : 'bad'
  const r = 42
  const c = 2 * Math.PI * r
  const offset = c - (clamped / 100) * c

  return (
    <div className={`erp-health erp-health--${tone}`}>
      <svg viewBox="0 0 100 100" className="erp-health__svg" aria-hidden>
        <circle cx="50" cy="50" r={r} className="erp-health__track" />
        <circle
          cx="50"
          cy="50"
          r={r}
          className="erp-health__value"
          strokeDasharray={c}
          strokeDashoffset={offset}
          transform="rotate(-90 50 50)"
        />
      </svg>
      <div className="erp-health__center">
        <strong>{clamped}</strong>
        <span>{label}</span>
      </div>
    </div>
  )
}
