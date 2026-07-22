import { NavLink } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes'

const TABS = [
  { label: 'Main', path: ROUTES.DASHBOARD, end: true },
  { label: 'Accounts', path: ROUTES.DASHBOARD_ACCOUNTS },
  { label: 'Sales', path: ROUTES.DASHBOARD_SALES },
  { label: 'Purchase', path: ROUTES.DASHBOARD_PURCHASE },
  { label: 'Inventory', path: ROUTES.DASHBOARD_INVENTORY },
]

export default function ModuleDashNav() {
  return (
    <nav className="erp-dash-nav" aria-label="Dashboard modules">
      {TABS.map((tab) => (
        <NavLink
          key={tab.path}
          to={tab.path}
          end={tab.end}
          className={({ isActive }) => `erp-dash-nav__link${isActive ? ' is-active' : ''}`}
        >
          {tab.label}
        </NavLink>
      ))}
    </nav>
  )
}
