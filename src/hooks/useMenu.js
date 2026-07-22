import { useAuth } from '../context/AuthContext'

/**
 * Hook for consuming dynamic navigation from AuthContext.
 *
 * Menus are loaded once after login and persisted in localStorage.
 * Components should read from this hook instead of calling the API directly
 * to avoid duplicate requests.
 *
 * Reference pattern for future global data:
 * - Service fetches raw data
 * - Model transforms/filters data
 * - Context owns state + persistence
 * - Hook exposes a simple read API to components
 */
export function useMenu() {
  const {
    menuTree,
    menuLoading,
    menuError,
    refreshMenus,
    user,
  } = useAuth()

  const username = user?.uName || user?.UName || ''

  return {
    menuTree: menuTree ?? [],
    menuLoading,
    menuError,
    refreshMenus,
    username,
    hasMenus: (menuTree ?? []).length > 0,
  }
}
