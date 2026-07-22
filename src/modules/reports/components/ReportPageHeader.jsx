/**
 * Reusable print header for account reports.
 */
export default function ReportPageHeader({ title, subtitle, meta = [] }) {
  return (
    <header className="report-print-header">
      <h1 className="report-print-header__title">{title}</h1>
      {subtitle && <p className="report-print-header__subtitle">{subtitle}</p>}
      {meta.length > 0 && (
        <dl className="report-print-header__meta">
          {meta.map(({ label, value }) => (
            <div key={label} className="report-print-header__meta-item">
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
    </header>
  )
}
