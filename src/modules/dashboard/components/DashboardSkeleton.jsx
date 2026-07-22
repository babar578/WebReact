export default function DashboardSkeleton() {
  return (
    <div className="erp-skeleton" aria-busy="true" aria-label="Loading dashboard">
      <div className="erp-skeleton__nav" />
      <div className="erp-skeleton__kpis">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="erp-skeleton__card" />
        ))}
      </div>
      <div className="erp-skeleton__grid">
        <div className="erp-skeleton__panel" />
        <div className="erp-skeleton__panel" />
        <div className="erp-skeleton__panel" />
        <div className="erp-skeleton__panel" />
      </div>
    </div>
  )
}
