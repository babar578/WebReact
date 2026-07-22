import { useAuth } from '../context/AuthContext'
import { getLoggedInFinancialYear, getLoggedInFyCode } from '../utils/sessionFy'

/**
 * FYCode for API calls — from AuthContext with localStorage fallback (set at login).
 */
export function useSessionFy() {
  const { financialYear, financialYearName } = useAuth()
  const storedFy = getLoggedInFinancialYear()

  const fy = financialYear?.fyCode ? financialYear : storedFy
  const fyCode = Number(fy?.fyCode ?? getLoggedInFyCode()) || 0
  const fyName = financialYearName || fy?.fyName || ''

  return { fy, fyCode, fyName }
}
