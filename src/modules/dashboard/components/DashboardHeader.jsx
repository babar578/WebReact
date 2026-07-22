import ModuleDashNav from './ModuleDashNav'
import Button from '../../../components/common/Button'

export default function DashboardHeader({
  title,
  subtitle,
  fyName,
  onRefresh,
  refreshing,
}) {
  return (
    <header className="erp-dash-header">
      <div className="erp-dash-header__top">
        <div>
          <p className="erp-dash-header__eyebrow">Enterprise workspace</p>
          <h1>{title}</h1>
          <p className="erp-dash-header__sub">
            {subtitle}
            {fyName ? ` · FY ${fyName}` : ''}
          </p>
        </div>
        <Button type="button" variant="ghost" onClick={onRefresh} disabled={refreshing}>
          {refreshing ? 'Refreshing…' : 'Refresh live data'}
        </Button>
      </div>
      <ModuleDashNav />
    </header>
  )
}
