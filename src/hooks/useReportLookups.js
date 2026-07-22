import { useEffect, useState } from 'react'
import { glAccountLookupService } from '../services/glAccountLookupService'
import { ajvLookupService } from '../services/ajvLookupService'
import { glcl1Service } from '../services/glcl1Service'
import { glcl2Service } from '../services/glcl2Service'
import { glcl3Service } from '../services/glcl3Service'
import { getApiErrorMessage } from '../utils/apiError'

function toOptions(rows, codeKey, nameKey, abbrKey) {
  return (rows || [])
    .filter((r) => Number(r[codeKey]) > 0)
    .map((r) => ({
      code: Number(r[codeKey]),
      name: r[nameKey] || '',
      abbr: r[abbrKey] || '',
      label: `${r[abbrKey] || ''} — ${r[nameKey] || ''}`.replace(/^ — /, '').trim() || String(r[codeKey]),
      glcl1Code: Number(r.GLCL1Code) || 0,
      glcl2Code: Number(r.GLCL2Code) || 0,
      glcl1Type: r.GLCL1Type || '',
      glcl3Type: r.GLCL3Type || '',
    }))
    .sort((a, b) => a.label.localeCompare(b.label))
}

/**
 * GL account, currency, and COA level lookups for report criteria panels.
 */
export function useReportLookups() {
  const [accounts, setAccounts] = useState([])
  const [currencies, setCurrencies] = useState([])
  const [glcl1Options, setGlcl1Options] = useState([])
  const [glcl2Options, setGlcl2Options] = useState([])
  const [glcl3Options, setGlcl3Options] = useState([])
  const [accountTypes, setAccountTypes] = useState([])

  const [accountsLoading, setAccountsLoading] = useState(true)
  const [currenciesLoading, setCurrenciesLoading] = useState(true)
  const [coaLoading, setCoaLoading] = useState(true)
  const [glcl3Loading, setGlcl3Loading] = useState(true)
  const [accountsError, setAccountsError] = useState(null)
  const [currenciesError, setCurrenciesError] = useState(null)
  const [coaError, setCoaError] = useState(null)
  const [glcl3Error, setGlcl3Error] = useState(null)

  useEffect(() => {
    let cancelled = false

    const loadAccounts = async () => {
      setAccountsLoading(true)
      setAccountsError(null)
      try {
        const rows = await glAccountLookupService.getGlAccounts()
        if (!cancelled) setAccounts(rows)
      } catch (err) {
        if (!cancelled) {
          setAccounts([])
          setAccountsError(getApiErrorMessage(err, 'Failed to load GL accounts'))
        }
      } finally {
        if (!cancelled) setAccountsLoading(false)
      }
    }

    const loadCurrencies = async () => {
      setCurrenciesLoading(true)
      setCurrenciesError(null)
      try {
        const rows = await ajvLookupService.getCurrencies()
        if (!cancelled) setCurrencies(rows)
      } catch (err) {
        if (!cancelled) {
          setCurrencies([])
          setCurrenciesError(getApiErrorMessage(err, 'Failed to load currencies'))
        }
      } finally {
        if (!cancelled) setCurrenciesLoading(false)
      }
    }

    const loadCoaLevels = async () => {
      setCoaLoading(true)
      setCoaError(null)
      try {
        const [l1, l2] = await Promise.all([
          glcl1Service.getGlcl1List(),
          glcl2Service.getGlcl2List(),
        ])
        if (!cancelled) {
          setGlcl1Options(toOptions(l1, 'GLCL1Code', 'GLCL1Name', 'GLCL1Abbr'))
          setGlcl2Options(toOptions(l2, 'GLCL2Code', 'GLCL2Name', 'GLCL2Abbr'))
          const types = [...new Set(l1.map((r) => String(r.GLCL1Type || '').trim()).filter(Boolean))]
          setAccountTypes(types.sort())
        }
      } catch (err) {
        if (!cancelled) {
          setCoaError(err.userMessage || err.message || 'Failed to load COA levels')
        }
      } finally {
        if (!cancelled) setCoaLoading(false)
      }
    }

    /** COA Level III — GET /api/tSTG_GLCL3/GettSTG_GLCL3Async */
    const loadGlcl3 = async () => {
      setGlcl3Loading(true)
      setGlcl3Error(null)
      try {
        const l3 = await glcl3Service.getGlcl3List()
        if (!cancelled) {
          setGlcl3Options(toOptions(l3, 'GLCL3Code', 'GLCL3Name', 'GLCL3Abbr'))
        }
      } catch (err) {
        if (!cancelled) {
          setGlcl3Options([])
          setGlcl3Error(getApiErrorMessage(err, 'Failed to load COA Level III'))
        }
      } finally {
        if (!cancelled) setGlcl3Loading(false)
      }
    }

    loadAccounts()
    loadCurrencies()
    loadCoaLevels()
    loadGlcl3()

    return () => {
      cancelled = true
    }
  }, [])

  return {
    accounts,
    currencies,
    glcl1Options,
    glcl2Options,
    glcl3Options,
    accountTypes,
    accountsLoading,
    currenciesLoading,
    coaLoading,
    glcl3Loading,
    accountsError,
    currenciesError,
    coaError,
    glcl3Error,
    lookupsLoading: currenciesLoading || coaLoading || glcl3Loading,
  }
}
