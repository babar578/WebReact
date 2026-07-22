import { useMemo } from 'react'
import { useMenu } from '../../hooks/useMenu'
import { mergeStaticNavItems } from '../../utils/navMenuMerge'
import SubMenu from './SubMenu'
import MenuItemLink from './MenuItem'

/**
 * Dynamic sidebar — renders user-specific menu tree from AuthContext.
 *
 * Data flow:
 * 1. Login → menuService.getMenus(username) → stored in AuthContext + localStorage
 * 2. Sidebar reads menuTree via useMenu() hook
 * 3. Each row becomes SubMenu (parent) or MenuItemLink (direct link)
 *
 * No hardcoded nav items — entire structure comes from GET /api/tSC_MRU/GettSC_MRUAsync.
 */
export default function Sidebar({ isOpen, onClose }) {
  const { menuTree, menuLoading, menuError, refreshMenus } = useMenu()

  /** DB menu + static Accounts › AJV when not assigned in tSC_MRU */
  const navItems = useMemo(() => mergeStaticNavItems(menuTree), [menuTree])

  const handleNavigate = () => onClose?.()

  return (
    <aside
      id="app-sidebar"
      className={`sidebar ${isOpen ? 'sidebar--open' : ''}`}
      aria-hidden={!isOpen}
    >
      <div className="sidebar__header">
        <span className="sidebar__brand">WebReact</span>
        <button type="button" className="sidebar__close" onClick={onClose} aria-label="Close">
          ×
        </button>
      </div>

      <nav className="sidebar__nav" aria-label="Main navigation">
        {menuLoading && (
          <p className="sidebar__status">Loading menu...</p>
        )}

        {menuError && !menuLoading && (
          <div className="sidebar__status sidebar__status--error">
            <p>{menuError}</p>
            <button type="button" className="btn btn--ghost btn--sm" onClick={refreshMenus}>
              Retry
            </button>
          </div>
        )}

        {!menuLoading && !menuError && navItems.length === 0 && (
          <p className="sidebar__status">No menu assigned to your account.</p>
        )}

        {!menuLoading &&
          navItems.map((item) => {
            const hasChildren = item.children?.length > 0
            const isDirectLink = item.routePath && !hasChildren

            if (isDirectLink) {
              return (
                <MenuItemLink
                  key={item.uid || item.mn}
                  item={item}
                  onNavigate={handleNavigate}
                />
              )
            }

            return (
              <SubMenu
                key={item.uid || item.mn}
                item={item}
                onNavigate={handleNavigate}
              />
            )
          })}
      </nav>
    </aside>
  )
}
