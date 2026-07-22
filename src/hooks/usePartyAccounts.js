import { useCallback, useEffect, useMemo, useState } from 'react'
import { glAccountLookupService } from '../services/glAccountLookupService'
import { COA_PARTY_TYPES, isPartyType } from '../constants/coaAccountTypes'

/**
 * Shared party/account lookup for Sale / Purchase / Voucher / POS.
 * Filters active GLCL4 by GLCL3Type — never invents separate Customer/Supplier IDs.
 *
 * @param {'CUSTOMER'|'VENDOR'|'BANK'|'CASH'|Array<string>|null} accountType
 *   Pass null/undefined for all active L4 accounts.
 */
export function usePartyAccounts(accountType = null) {
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const typeKey = useMemo(() => {
    if (accountType == null) return ''
    if (Array.isArray(accountType)) {
      return accountType
        .map((t) => String(t).toUpperCase())
        .filter(Boolean)
        .sort()
        .join('|')
    }
    return String(accountType).toUpperCase()
  }, [accountType])

  const refresh = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const types = typeKey
        ? typeKey.split('|').filter((t) => COA_PARTY_TYPES.includes(t) || t === 'GENERAL')
        : null
      const rows = await glAccountLookupService.getGlAccounts({
        includeInactive: false,
        glcl3Types: types?.length ? types : undefined,
      })
      setAccounts(rows)
    } catch (err) {
      setError(err.message || 'Failed to load accounts')
      setAccounts([])
    } finally {
      setLoading(false)
    }
  }, [typeKey])

  useEffect(() => {
    refresh()
  }, [refresh])

  const options = useMemo(
    () =>
      accounts.map((a) => ({
        ...a,
        value: a.code,
        label: a.label || `${a.abbr} — ${a.name}`,
        isParty: isPartyType(a.glcl3Type),
      })),
    [accounts]
  )

  return { accounts: options, loading, error, refresh }
}

export default usePartyAccounts
