import { apiClient } from '../api'
import { API_ENDPOINTS } from '../constants/api'

/**
 * Extracts user session from login API response.
 * Note: GetTSC_ULoginAsync may return a Task wrapper ({ result: {...} }) depending on serialization.
 */
const normalizeSession = (data) => {
  if (!data) return null
  if (data.uName || data.UName) return data
  if (data.result) return data.result
  return data
}

/**
 * Authentication service — uses Common/GetUserLoginAsync for credential validation.
 * Falls back to tSC_U/GetTSC_ULoginAsync when a JWT is returned (optional on this API).
 *
 * Financial Year:
 * The selected FY is included in the login payload and returned with the session.
 * bmSmartX modules filter data by FY — storing it at login keeps the active year
 * available app-wide via AuthContext / localStorage.
 */
export const authService = {
  /**
   * @param {{
   *   UName: string,
   *   UPwd: string,
   *   financialYear: import('../models/FinancialYear').FinancialYear
   * }} credentials
   * @returns {Promise<{ user: object, token: string, financialYear: object }>}
   */
  async login(credentials) {
    const { financialYear, UName, UPwd } = credentials

    const { data } = await apiClient.post(API_ENDPOINTS.COMMON.LOGIN, {
      UName,
      UPwd,
      UFy: String(financialYear.fyCode),
      FYCode: financialYear.fyCode,
    })

    const session = normalizeSession(data)

    if (!session?.uName && !session?.UName) {
      throw new Error('Invalid username or password')
    }

    // Attach selected FY to session so downstream modules can read it from user context
    const userWithFy = {
      ...session,
      financialYear,
      fyCode: financialYear.fyCode,
      fyName: financialYear.fyName,
    }

    let token = session.userJWTToken || session.UserJWTToken || ''

    if (!token) {
      try {
        const { data: jwtData } = await apiClient.post(API_ENDPOINTS.TSC_U.LOGIN, {
          UName,
          UPwd,
        })
        const jwtSession = normalizeSession(jwtData)
        token = jwtSession?.userJWTToken || jwtSession?.UserJWTToken || ''
      } catch {
        // JWT endpoint unavailable — API auth middleware is disabled anyway
      }
    }

    return {
      user: userWithFy,
      token,
      financialYear,
    }
  },
}
