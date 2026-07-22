import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import {
  NAVBAR_QUICK_LINKS,
  isQuickLinkActive,
  resolveModuleNavLinks,
  isNavLinkActive,
  resolveNavbarBreadcrumbs,
} from '../../constants/navConfig'

/**
 * Top navigation bar — company, shop, FY, user, module breadcrumb, quick links.
 * Sidebar holds the full DB-driven menu; navbar shows context + module shortcuts.
 */
export default function Navbar({ sidebarOpen = false, onMenuToggle }) {
  const { displayName, financialYearName, user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const companyName =
    user?.compName || user?.CompName || user?.companyName || 'bmSmartX'
  const shopName =
    user?.shopName || user?.ShopName || user?.uShopName || user?.UShopName || ''

  const breadcrumbs = resolveNavbarBreadcrumbs(location.pathname)
  const moduleNavLinks = resolveModuleNavLinks(location.pathname)

  const handleLogout = () => {
    logout()
    navigate(ROUTES.LOGIN)
  }

  return (
    <header className="navbar">
      <div className="navbar__left">
        <button
          type="button"
          className={`navbar__menu-btn${sidebarOpen ? ' navbar__menu-btn--active' : ''}`}
          onClick={onMenuToggle}
          aria-label={sidebarOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={sidebarOpen}
          aria-controls="app-sidebar"
        >
          ☰
        </button>
        <div className="navbar__brand-block">
          <h2 className="navbar__title">{companyName}</h2>
          {shopName && <span className="navbar__shop">{shopName}</span>}
        </div>
      </div>

      <nav className="navbar__center" aria-label="Module navigation">
        <div className="navbar__quick-links">
          {NAVBAR_QUICK_LINKS.map((link) => {
            const isActive = isQuickLinkActive(location.pathname, link)
            return (
              <NavLink
                key={link.path}
                to={link.path}
                className={`navbar__quick-link ${isActive ? 'navbar__quick-link--active' : ''}`}
                title={link.title || link.label}
              >
                {link.label}
              </NavLink>
            )
          })}
        </div>
        {moduleNavLinks.length > 0 && (
          <div className="navbar__module-links" aria-label="Module screens">
            {moduleNavLinks.map((link) => {
              const isActive = isNavLinkActive(location.pathname, link)
              return (
                <NavLink
                  key={link.path}
                  to={link.path}
                  end={Boolean(link.end)}
                  className={`navbar__module-link ${isActive ? 'navbar__module-link--active' : ''}`}
                >
                  {link.label}
                </NavLink>
              )
            })}
          </div>
        )}
        {breadcrumbs.length > 0 && (
          <ol className="navbar__breadcrumb">
            {breadcrumbs.map((crumb, index) => (
              <li key={`${crumb.label}-${index}`} className="navbar__breadcrumb-item">
                {crumb.path ? (
                  <NavLink to={crumb.path} className="navbar__breadcrumb-link">
                    {crumb.label}
                  </NavLink>
                ) : (
                  <span className="navbar__breadcrumb-text">{crumb.label}</span>
                )}
                {index < breadcrumbs.length - 1 && (
                  <span className="navbar__breadcrumb-sep" aria-hidden>
                    ›
                  </span>
                )}
              </li>
            ))}
          </ol>
        )}
      </nav>

      <div className="navbar__right">
        {financialYearName && (
          <span className="navbar__fy" title="Active Financial Year">
            FY: {financialYearName}
          </span>
        )}
        <span className="navbar__user">{displayName}</span>
        <button type="button" className="btn btn--ghost btn--sm" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </header>
  )
}
