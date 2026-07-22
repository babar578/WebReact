import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { authService } from '../services/authService'
import { menuService } from '../services/menuService'
import { STORAGE_KEYS } from '../constants/api'
import { storage } from '../utils/storage'

/**
 * AuthContext — global login state for the entire app.
 *
 * Flow:
 * 1. User submits login form (username, password, financial year) → authService.login()
 * 2. Token + user profile + selected FY stored in localStorage
 * 3. Menu tree loaded once via menuService.getMenus(username) and cached
 * 4. Axios interceptor reads token for subsequent API calls
 * 5. ProtectedRoute checks isAuthenticated before rendering dashboard routes
 */
const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => storage.get(STORAGE_KEYS.USER))
  const [token, setToken] = useState(() => storage.getString(STORAGE_KEYS.TOKEN))
  const [financialYear, setFinancialYear] = useState(() =>
    storage.get(STORAGE_KEYS.FINANCIAL_YEAR)
  )
  const [menuTree, setMenuTree] = useState(() => storage.get(STORAGE_KEYS.MENU_TREE))
  const [menuLoading, setMenuLoading] = useState(false)
  const [menuError, setMenuError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const menuFetchInFlight = useRef(false)

  const isAuthenticated = Boolean(user?.uName || user?.UName)

  const loadMenus = useCallback(async (username, { force = false } = {}) => {
    if (!username || menuFetchInFlight.current) return

    if (!force && menuTree?.length) return

    menuFetchInFlight.current = true
    setMenuLoading(true)
    setMenuError(null)

    try {
      const tree = await menuService.getMenus(username)
      storage.set(STORAGE_KEYS.MENU_TREE, tree)
      setMenuTree(tree)
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to load menu'
      setMenuError(typeof message === 'string' ? message : 'Failed to load menu')
    } finally {
      setMenuLoading(false)
      menuFetchInFlight.current = false
    }
  }, [menuTree])

  const refreshMenus = useCallback(() => {
    const username = user?.uName || user?.UName
    return loadMenus(username, { force: true })
  }, [user, loadMenus])

  // Rehydrate menus from API if user is logged in but cache is empty (e.g. cleared storage)
  useEffect(() => {
    if (isAuthenticated && !menuTree?.length && !menuLoading && !menuError) {
      const username = user?.uName || user?.UName
      loadMenus(username)
    }
  }, [isAuthenticated, menuTree, menuLoading, menuError, user, loadMenus])

  const login = useCallback(async (credentials) => {
    setLoading(true)
    setError(null)
    try {
      const {
        user: sessionUser,
        token: jwtToken,
        financialYear: selectedFy,
      } = await authService.login(credentials)

      storage.set(STORAGE_KEYS.USER, sessionUser)
      storage.set(STORAGE_KEYS.FINANCIAL_YEAR, selectedFy)
      if (jwtToken) {
        storage.setString(STORAGE_KEYS.TOKEN, jwtToken)
      }

      setUser(sessionUser)
      setToken(jwtToken)
      setFinancialYear(selectedFy)

      const username = sessionUser?.uName || sessionUser?.UName
      await loadMenus(username, { force: true })

      return sessionUser
    } catch (err) {
      const message =
        err.response?.data ||
        err.message ||
        'Login failed. Please check your credentials.'
      const errorText = typeof message === 'string' ? message : 'Login failed.'
      setError(errorText)
      throw new Error(errorText)
    } finally {
      setLoading(false)
    }
  }, [loadMenus])

  const logout = useCallback(() => {
    storage.remove(STORAGE_KEYS.USER)
    storage.remove(STORAGE_KEYS.TOKEN)
    storage.remove(STORAGE_KEYS.FINANCIAL_YEAR)
    storage.remove(STORAGE_KEYS.MENU_TREE)
    setUser(null)
    setToken(null)
    setFinancialYear(null)
    setMenuTree(null)
    setMenuError(null)
    setError(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      token,
      financialYear,
      menuTree,
      menuLoading,
      menuError,
      loadMenus,
      refreshMenus,
      loading,
      error,
      isAuthenticated,
      login,
      logout,
      displayName: user?.uFName || user?.UFName || user?.uName || user?.UName || 'User',
      financialYearName:
        financialYear?.fyName || user?.fyName || user?.financialYear?.fyName || '',
    }),
    [
      user,
      token,
      financialYear,
      menuTree,
      menuLoading,
      menuError,
      loadMenus,
      refreshMenus,
      loading,
      error,
      isAuthenticated,
      login,
      logout,
    ]
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

/** Hook to consume auth context — must be used inside AuthProvider */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return context
}
