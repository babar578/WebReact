import { NavLink } from 'react-router-dom'
import { resolveMenuPath, ROUTES } from '../../constants/routes'
import { isVoucherRoute, isPurchaseRoute, isSaleRoute } from '../../constants/navConfig'

/**
 * Leaf menu link — used for top-level items with a URL and submenu children.
 *
 * Routing: path is resolved from murl on every render so MENU_URL_MAP updates
 * apply immediately (cached menu trees may still store old /module/... paths).
 */
export default function MenuItemLink({ item, onNavigate, nested = false }) {
  const routePath = item.routePath || resolveMenuPath(item.murl, item.mn)
  if (!routePath) return null

  const className = ({ isActive }) =>
    `sidebar__link ${nested ? 'sidebar__link--nested' : ''} ${
      isActive ? 'sidebar__link--active' : ''
    }`

  const isActiveOverride =
    routePath === ROUTES.AJV
      ? (_, location) => isVoucherRoute(location.pathname)
      : routePath && isPurchaseRoute(routePath)
        ? (_, location) => {
            const loc = location.pathname.replace(/\/$/, '') || '/'
            const base = routePath.replace(/\/$/, '')
            return loc === base || loc.startsWith(`${base}/`)
          }
        : routePath && isSaleRoute(routePath)
          ? (_, location) => {
              const loc = location.pathname.replace(/\/$/, '') || '/'
              const base = routePath.replace(/\/$/, '')
              return loc === base || loc.startsWith(`${base}/`)
            }
          : routePath && isVoucherRoute(routePath)
            ? (_, location) => {
                const loc = location.pathname.replace(/\/$/, '') || '/'
                const base = routePath.replace(/\/$/, '')
                return loc === base || loc.startsWith(`${base}/`)
              }
            : undefined

  return (
    <NavLink
      to={routePath}
      className={className}
      title={item.md || item.mn}
      state={{ menuTitle: item.md, menuName: item.mn, legacyUrl: item.murl }}
      onClick={onNavigate}
      end={routePath === ROUTES.AJV ? false : undefined}
      isActive={isActiveOverride}
    >
      {!nested && <span className="sidebar__icon">▸</span>}
      {item.mn}
    </NavLink>
  )
}
