import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { buildMenuTree, filterMenusForUser } from '../models/MenuItem'

/**
 * Menu service — loads user-specific navigation from tSC_MRU controller.
 *
 * API: GET /api/tSC_MRU/GettSC_MRUAsync
 *
 * The backend returns all menu rows; filtering by uName happens here so each
 * user only sees menus assigned to them in the database.
 *
 * Future modules: add new pages in constants/routes.js MENU_URL_MAP, or they
 * will open the Module Under Development placeholder automatically.
 */
export const menuService = {
  /**
   * Fetches menus and returns a sorted, filtered, hierarchical tree.
   * @param {string} username — logged-in user from AuthContext
   * @returns {Promise<import('../models/MenuItem').MenuTreeNode[]>}
   */
  async getMenus(username) {
    const { data } = await apiClient.get(API_ENDPOINTS.TSC_MRU.LIST)
    const filtered = filterMenusForUser(data, username)
    return buildMenuTree(filtered)
  },
}
