import { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { resolveMenuPath, ROUTES } from '../../constants/routes'
import { isVoucherRoute, isPurchaseRoute, isReportRoute, isInventoryReportRoute } from '../../constants/navConfig'
import MenuItemLink from './MenuItem'

/**
 * Expandable parent menu — used when murl is empty and children exist.
 *
 * Parent-child rule: children have mnp === parent.mn (from API).
 * Clicking the parent toggles expand/collapse; children are MenuItemLink rows.
 */
export default function SubMenu({ item, onNavigate }) {
  const location = useLocation()

  const isChildRouteActive = (childPath) => {
    if (!childPath) return false
    if (isVoucherRoute(childPath)) {
      const loc = location.pathname.replace(/\/$/, '') || '/'
      const base = childPath.replace(/\/$/, '')
      return loc === base || loc.startsWith(`${base}/`)
    }
    if (isPurchaseRoute(childPath)) {
      const loc = location.pathname.replace(/\/$/, '') || '/'
      const base = childPath.replace(/\/$/, '')
      return loc === base || loc.startsWith(`${base}/`)
    }
    if (isReportRoute(childPath)) {
      const loc = location.pathname.replace(/\/$/, '') || '/'
      const base = childPath.replace(/\/$/, '')
      return loc === base || loc.startsWith(`${base}/`)
    }
    if (isInventoryReportRoute(childPath)) {
      const loc = location.pathname.replace(/\/$/, '') || '/'
      const base = childPath.replace(/\/$/, '')
      return loc === base || loc.startsWith(`${base}/`)
    }
    return (
      location.pathname === childPath ||
      location.pathname.startsWith(`${childPath}/`)
    )
  }

  const isChildActive = useMemo(
    () =>
      item.children?.some((child) => {
        const childPath = child.routePath || resolveMenuPath(child.murl, child.mn)
        return isChildRouteActive(childPath)
      }),
    [item.children, location.pathname]
  )

  const [open, setOpen] = useState(isChildActive)

  useEffect(() => {
    if (isChildActive) setOpen(true)
  }, [isChildActive])

  const hasChildren = item.children?.length > 0

  if (!hasChildren) {
    return <MenuItemLink item={item} onNavigate={onNavigate} />
  }

  return (
    <div className={`sidebar__group ${open ? 'sidebar__group--open' : ''}`}>
      <button
        type="button"
        className={`sidebar__group-toggle ${isChildActive ? 'sidebar__group-toggle--active' : ''}`}
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        title={item.md || item.mn}
      >
        <span className="sidebar__icon">▣</span>
        <span className="sidebar__group-label">{item.mn}</span>
        <span className="sidebar__group-chevron" aria-hidden>
          {open ? '▾' : '▸'}
        </span>
      </button>

      {open && (
        <div className="sidebar__subnav">
          {item.children.map((child) => (
            <MenuItemLink
              key={child.uid || `${child.mn}-${child.mss}`}
              item={child}
              onNavigate={onNavigate}
              nested
            />
          ))}
        </div>
      )}
    </div>
  )
}
