import { Link, Navigate, useLocation } from 'react-router-dom'
import { resolveModuleLegacyPath } from '../constants/routes'

/**
 * Placeholder for menu routes not yet implemented in React.
 *
 * When a menu murl is not in MENU_URL_MAP, resolveMenuPath() routes here.
 * If the path is now mapped (e.g. /module/Setups/SetupCurrencies), redirect
 * to the real React page so old sidebar links and bookmarks still work.
 */
export default function ModulePlaceholderPage() {
  const location = useLocation()
  const redirectTo = resolveModuleLegacyPath(location.pathname)

  if (redirectTo) {
    return <Navigate to={redirectTo} replace />
  }

  const legacyPath = location.pathname.replace(/^\/module/i, '') || location.pathname
  const menuTitle = location.state?.menuTitle
  const menuName = location.state?.menuName

  return (
    <div className="page">
      <header className="page__header">
        <h1>{menuName || 'Module Under Development'}</h1>
        {menuTitle && <p>{menuTitle}</p>}
      </header>

      <div className="placeholder-card">
        <h2>Module Under Development</h2>
        <p>
          This menu item is registered in the database but does not yet have a React
          page. Wire it up by adding a route mapping in{' '}
          <code>src/constants/routes.js</code> (<code>MENU_URL_MAP</code>).
        </p>
        {legacyPath && (
          <p className="placeholder-card__path">
            Legacy URL: <code>{legacyPath}</code>
          </p>
        )}
        <Link to="/dashboard" className="btn btn--ghost">
          Back to Dashboard
        </Link>
      </div>
    </div>
  )
}
