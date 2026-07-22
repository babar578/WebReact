import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'
import { normalizeFinancialYears } from '../models/FinancialYear'

/**
 * Financial Year service — loads FY list for the login dropdown.
 *
 * API: GET /api/tCG_FYs/GettCG_FYsAsync
 * Controller: tCG_FYsController (bmSmartX.GUI)
 *
 * Called once when the login page mounts. The selected FY is then passed into
 * the auth flow and persisted so every module can read the active year from
 * AuthContext / localStorage.
 */
export const financialYearService = {
  /**
   * Fetches all financial years and returns normalized, active-only list.
   * @returns {Promise<import('../models/FinancialYear').FinancialYear[]>}
   */
  async getFinancialYears() {
    const { data } = await apiClient.get(API_ENDPOINTS.TCG_FYS.LIST)

    return normalizeFinancialYears(data).sort(
      (a, b) => b.fyCode - a.fyCode
    )
  },
}