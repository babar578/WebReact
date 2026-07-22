import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useSessionFy } from '../../hooks/useSessionFy'
import { useAccountReport } from '../../hooks/useAccountReport'
import { useReportLookups } from '../../hooks/useReportLookups'
import { REPORT_REGISTRY } from '../../constants/reportRegistry'
import {
  emptyReportCriteria,
  validateTrialBalanceCriteria,
} from '../../models/ReportCriteriaModel'
import Button from '../../components/common/Button'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import { exportToCsv, exportToExcel } from '../../utils/gridExport'
import { getApiErrorMessage } from '../../utils/apiError'
import {
  sortTrialBalanceRows,
  buildTrialBalanceSubtitle,
  flattenTrialBalanceForExport,
  TRIAL_BALANCE_EXPORT_COLUMNS,
} from '../../utils/trialBalancePrintUtils'
import AccountReportCriteriaForm from './ReportCriteriaFields'
import ReportPrintModal from './components/ReportPrintModal'
import TrialBalancePrintView from './components/TrialBalancePrintView'
import TrialBalanceBodyView from './components/TrialBalanceBodyView'

const CONFIG = REPORT_REGISTRY['trial-balance']

const SEARCH_KEYS = [
  'GLCL4Code',
  'GLCL4Abbr',
  'GLCL4Name',
  'GLCL1Name',
  'GLCL2Name',
  'GLCL3Name',
  'GLCL1Type',
]

function loadSavedFilters(storageKey) {
  try {
    const raw = sessionStorage.getItem(storageKey)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return { search: '' }
}

export default function TrialBalanceReport() {
  const { financialYear, financialYearName } = useAuth()
  const { showError } = useToast()
  const { fyCode } = useSessionFy()
  const { rows, loading, error, hasRun, runReport } = useAccountReport(CONFIG)
  const lookups = useReportLookups()

  const [criteria, setCriteria] = useState(() =>
    emptyReportCriteria({ fyCode, financialYear })
  )
  const [criteriaErrors, setCriteriaErrors] = useState({})
  const [glcl3DisplayName, setGlcl3DisplayName] = useState('')
  const [accountDisplayName, setAccountDisplayName] = useState('')
  const [filters, setFilters] = useState(() => loadSavedFilters(CONFIG.filterStorageKey))
  const [printOpen, setPrintOpen] = useState(false)

  useEffect(() => {
    if (fyCode) {
      setCriteria((prev) => ({ ...prev, FYCode: fyCode }))
    }
  }, [fyCode])

  useEffect(() => {
    if (!lookups.currencies.length) return
    setCriteria((prev) => {
      if (prev.CurCode && lookups.currencies.some((c) => c.code === prev.CurCode)) {
        return prev
      }
      const first = lookups.currencies[0]
      return first ? { ...prev, CurCode: first.code } : prev
    })
  }, [lookups.currencies])

  useEffect(() => {
    sessionStorage.setItem(CONFIG.filterStorageKey, JSON.stringify(filters))
  }, [filters])

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    let list = sortTrialBalanceRows(rows)

    if (term) {
      list = list.filter((row) =>
        SEARCH_KEYS.map((k) => String(row[k] ?? '').toLowerCase())
          .join(' ')
          .includes(term)
      )
    }

    return list
  }, [rows, filters])

  const exportRows = useMemo(() => flattenTrialBalanceForExport(filtered), [filtered])

  const dateSubtitle = useMemo(
    () => buildTrialBalanceSubtitle(criteria),
    [criteria]
  )

  const handleCriteriaChange = useCallback((field, value) => {
    setCriteria((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'GLCL1Code') {
        next.GLCL2Code = 0
        next.GLCL3Code = 0
        next.AccCode = 0
      } else if (field === 'GLCL2Code') {
        next.GLCL3Code = 0
        next.AccCode = 0
      } else if (field === 'GLCL3Code') {
        next.AccCode = 0
      } else if (field === 'AccType') {
        next.GLCL3Code = 0
        next.AccCode = 0
      }
      return next
    })
    setCriteriaErrors((prev) => ({ ...prev, [field]: undefined }))

    if (field === 'GLCL1Code' || field === 'GLCL2Code' || field === 'AccType') {
      setGlcl3DisplayName('')
      setAccountDisplayName('')
    } else if (field === 'GLCL3Code') {
      setAccountDisplayName('')
    }
  }, [])

  const handleRunReport = useCallback(async () => {
    const nextCriteria = { ...criteria, FYCode: fyCode || criteria.FYCode }
    const errors = validateTrialBalanceCriteria(nextCriteria)
    setCriteriaErrors(errors)
    if (Object.keys(errors).length) return

    try {
      await runReport(nextCriteria)
    } catch (err) {
      showError(getApiErrorMessage(err, 'Failed to run trial balance report'))
    }
  }, [criteria, fyCode, runReport, showError])

  const handleExportCsv = () => {
    if (!exportRows.length) return
    try {
      exportToCsv(`trial-balance-fy${fyCode}`, TRIAL_BALANCE_EXPORT_COLUMNS, exportRows)
    } catch (err) {
      showError(getApiErrorMessage(err, 'Export failed'))
    }
  }

  const handleExportExcel = () => {
    if (!exportRows.length) return
    try {
      exportToExcel(`trial-balance-fy${fyCode}`, TRIAL_BALANCE_EXPORT_COLUMNS, exportRows)
    } catch (err) {
      showError(getApiErrorMessage(err, 'Export failed'))
    }
  }

  return (
    <div className="page page--ajv page--report">
      <header className="page__header page__header--row">
        <div>
          <h1>{CONFIG.label}</h1>
          <p className="page__subtitle">GL trial balance — ComReport</p>
        </div>
      </header>

      <AccountReportCriteriaForm
        criteria={criteria}
        errors={criteriaErrors}
        financialYear={financialYear}
        accounts={lookups.accounts}
        currencies={lookups.currencies}
        glcl1Options={lookups.glcl1Options}
        glcl2Options={lookups.glcl2Options}
        glcl3Options={lookups.glcl3Options}
        accountTypes={lookups.accountTypes}
        accountsLoading={lookups.accountsLoading}
        currenciesLoading={lookups.currenciesLoading}
        coaLoading={lookups.coaLoading}
        glcl3Loading={lookups.glcl3Loading}
        accountsError={lookups.accountsError}
        currenciesError={lookups.currenciesError}
        coaError={lookups.coaError}
        glcl3Error={lookups.glcl3Error}
        lookupsLoading={lookups.lookupsLoading}
        accountDisplayName={accountDisplayName}
        glcl3DisplayName={glcl3DisplayName}
        requireAccount={false}
        loading={loading}
        onChange={handleCriteriaChange}
        onGlcl3NameChange={setGlcl3DisplayName}
        onAccountNameChange={setAccountDisplayName}
        onRun={handleRunReport}
      />

      {hasRun && (
        <div className="grid-toolbar">
          <input
            type="search"
            className="grid-toolbar__search form-field__input"
            placeholder="Search results..."
            value={filters.search}
            onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value }))}
          />
          <div className="grid-toolbar__actions">
            <Button type="button" variant="ghost" onClick={() => setPrintOpen(true)} disabled={!filtered.length}>
              Print
            </Button>
            <Button type="button" variant="ghost" onClick={handleExportCsv} disabled={!exportRows.length}>
              Export CSV
            </Button>
            <Button type="button" variant="ghost" onClick={handleExportExcel} disabled={!exportRows.length}>
              Export Excel
            </Button>
          </div>
        </div>
      )}

      {loading && <PageLoader message="Running trial balance report..." />}
      {error && hasRun && <PageError message={error} onRetry={handleRunReport} />}
      {!loading && hasRun && !error && rows.length === 0 && (
        <EmptyState message="No trial balance rows found for the selected criteria." />
      )}
      {!loading && hasRun && !error && rows.length > 0 && filtered.length === 0 && (
        <EmptyState message="No rows match your search." />
      )}

      {!loading && hasRun && !error && filtered.length > 0 && (
        <div className="trb-screen-rpt">
          <header className="trb-print-rpt__page-header">
            <div className="trb-print-rpt__header-top">
              <div className="trb-print-rpt__header-brand">
                <div className="trb-print-rpt__logo-slot" aria-hidden />
                <div className="trb-print-rpt__titles">
                  <h2 className="trb-print-rpt__main-title">{CONFIG.label}</h2>
                  {dateSubtitle && <p className="trb-print-rpt__sub-title">{dateSubtitle}</p>}
                  {accountDisplayName && (
                    <p className="trb-print-rpt__account-filter">{accountDisplayName}</p>
                  )}
                </div>
              </div>
              {financialYearName && (
                <div className="trb-print-rpt__header-right">
                  <div className="trb-print-rpt__company">{financialYearName}</div>
                </div>
              )}
            </div>
            <hr className="trb-print-rpt__rule" />
          </header>
          <TrialBalanceBodyView rows={filtered} showSignatures />
        </div>
      )}

      <ReportPrintModal
        isOpen={printOpen}
        title={CONFIG.label}
        printElementId="trial-balance-print"
        printDisabled={!filtered.length}
        onPrintError={showError}
        onClose={() => setPrintOpen(false)}
      >
        <TrialBalancePrintView
          title={CONFIG.label}
          criteria={criteria}
          accountName={accountDisplayName}
          rows={filtered}
          companyName={financialYearName}
        />
      </ReportPrintModal>
    </div>
  )
}
