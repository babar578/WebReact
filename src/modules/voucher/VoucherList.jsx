import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useToast } from '../../context/ToastContext'
import { useSessionFy } from '../../hooks/useSessionFy'
import { useVoucherList } from '../../hooks/useVoucher'
import { useVoucherPrint } from '../../hooks/useVoucherPrint'
import { getVoucherRoutes } from '../../constants/voucherRegistry'
import { getVoucherRowStatusClass } from '../../models/VoucherModel'
import Button from '../../components/common/Button'
import ConfirmModal from '../../components/common/ConfirmModal'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import { formatBoolean, formatDate, formatNumber, formatText } from '../../utils/formatters'
import { exportToCsv, exportToExcel } from '../../utils/gridExport'
import { getApiErrorMessage } from '../../utils/apiError'
import ReportPrintModal from '../reports/components/ReportPrintModal'
import VoucherPrintView from '../reports/components/VoucherPrintView'

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]

const LIST_COLUMNS = [
  { key: 'VrNoF', label: 'Voucher #' },
  { key: 'VrDate', label: 'Voucher Date' },
  { key: 'DueDate', label: 'Due Date' },
  { key: 'CurName', label: 'Currency' },
  { key: 'ExRate', label: 'Exch. Rate' },
  { key: 'AmtDR', label: 'Debit' },
  { key: 'AmtCR', label: 'Credit' },
  { key: 'Remarks', label: 'Remarks' },
  { key: 'IsPosted', label: 'Posted' },
  { key: 'IsLocked', label: 'Locked' },
]

const SORTABLE_KEYS = LIST_COLUMNS.map((c) => c.key)

function loadSavedFilters(storageKey) {
  try {
    const raw = sessionStorage.getItem(storageKey)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return { search: '', sortKey: 'VrDate', sortDir: 'desc', page: 1, pageSize: 25 }
}

/**
 * GL voucher list — FY-scoped headers from GettSTGVrSHAsync, filtered by TTCode.
 * @param {{ config: import('../../constants/voucherRegistry').VoucherTypeConfig }} props
 */
export default function VoucherList({ config }) {
  const navigate = useNavigate()
  const { showError } = useToast()
  const { fyCode } = useSessionFy()
  const routes = useMemo(() => getVoucherRoutes(config.slug), [config.slug])

  const { vouchers, loading, error, refresh } = useVoucherList(config, fyCode)
  const {
    printOpen,
    printLoading,
    printVoucher,
    closePrint,
    openPrintByVrNo,
  } = useVoucherPrint(config)

  const [filters, setFilters] = useState(() => loadSavedFilters(config.filterStorageKey))
  const [visibleCols, setVisibleCols] = useState(() =>
    Object.fromEntries(LIST_COLUMNS.map((c) => [c.key, true]))
  )
  const [showColChooser, setShowColChooser] = useState(false)
  const [lockedVoucher, setLockedVoucher] = useState(null)

  const handleOpenVoucher = useCallback(
    (row) => {
      if (row.IsLocked) {
        setLockedVoucher(row)
        return
      }
      navigate(routes.edit(row.VrNo))
    },
    [navigate, routes]
  )

  const dismissLockedModal = useCallback(() => setLockedVoucher(null), [])

  const handlePrintVoucher = useCallback(
    (row, event) => {
      event?.stopPropagation()
      openPrintByVrNo(row.VrNo, row)
    },
    [openPrintByVrNo]
  )

  useEffect(() => {
    sessionStorage.setItem(config.filterStorageKey, JSON.stringify(filters))
  }, [filters, config.filterStorageKey])

  const columns = useMemo(
    () => LIST_COLUMNS.filter((c) => visibleCols[c.key] !== false),
    [visibleCols]
  )

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    let rows = vouchers

    if (term) {
      rows = rows.filter((row) =>
        SORTABLE_KEYS.map((k) => String(row[k] ?? '').toLowerCase())
          .join(' ')
          .includes(term)
      )
    }

    const { sortKey, sortDir } = filters
    rows = [...rows].sort((a, b) => {
      let av = a[sortKey]
      let bv = b[sortKey]

      if (['AmtDR', 'AmtCR', 'ExRate', 'VrNo'].includes(sortKey)) {
        av = Number(av) || 0
        bv = Number(bv) || 0
      } else if (sortKey === 'IsPosted' || sortKey === 'IsLocked') {
        av = av ? 1 : 0
        bv = bv ? 1 : 0
      } else if (sortKey.includes('Date')) {
        av = String(av ?? '')
        bv = String(bv ?? '')
      } else {
        av = String(av ?? '').toLowerCase()
        bv = String(bv ?? '').toLowerCase()
      }

      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })

    return rows
  }, [vouchers, filters])

  const totalPages = Math.max(1, Math.ceil(filtered.length / filters.pageSize))
  const currentPage = Math.min(filters.page, totalPages)

  const pageRows = useMemo(() => {
    const start = (currentPage - 1) * filters.pageSize
    return filtered.slice(start, start + filters.pageSize)
  }, [filtered, currentPage, filters.pageSize])

  const handleSort = useCallback((key) => {
    setFilters((prev) => ({
      ...prev,
      sortKey: key,
      sortDir: prev.sortKey === key && prev.sortDir === 'asc' ? 'desc' : 'asc',
      page: 1,
    }))
  }, [])

  const handleExportCsv = () => {
    try {
      exportToCsv(`${config.slug}-vouchers-fy${fyCode}`, columns, filtered)
    } catch (err) {
      showError(getApiErrorMessage(err, 'Export failed'))
    }
  }

  const handleExportExcel = () => {
    try {
      exportToExcel(`${config.slug}-vouchers-fy${fyCode}`, columns, filtered)
    } catch (err) {
      showError(getApiErrorMessage(err, 'Export failed'))
    }
  }

  const sortIndicator = (key) => {
    if (filters.sortKey !== key) return ''
    return filters.sortDir === 'asc' ? ' ▲' : ' ▼'
  }

  const renderCell = (row, key) => {
    if (key === 'IsPosted' || key === 'IsLocked') {
      return (
        <span className={`badge ${row[key] ? 'badge--success' : 'badge--muted'}`}>
          {formatBoolean(row[key])}
        </span>
      )
    }
    if (key === 'AmtDR' || key === 'AmtCR' || key === 'ExRate') {
      return formatNumber(row[key])
    }
    if (key.includes('Date')) return formatDate(row[key])
    return formatText(row[key])
  }

  const listTitle = `${config.shortLabel} — ${config.label}`

  return (
    <div className="page page--ajv">
      <header className="page__header page__header--row">
        <div>
          <h1>{listTitle}</h1>
        </div>
        <Link to={routes.create}>
          <Button>Add Voucher</Button>
        </Link>
      </header>

      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder="Search vouchers..."
          value={filters.search}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))
          }
        />
        <div className="grid-toolbar__actions">
          <Button type="button" variant="ghost" onClick={refresh} disabled={loading}>
            Refresh
          </Button>
          <Button type="button" variant="ghost" onClick={handleExportCsv} disabled={!filtered.length}>
            Export CSV
          </Button>
          <Button type="button" variant="ghost" onClick={handleExportExcel} disabled={!filtered.length}>
            Export Excel
          </Button>
          <Button type="button" variant="ghost" onClick={() => setShowColChooser((v) => !v)}>
            Columns
          </Button>
        </div>
      </div>

      {showColChooser && (
        <div className="ajv-col-chooser">
          {LIST_COLUMNS.map((c) => (
            <label key={c.key} className="checkbox-field">
              <input
                type="checkbox"
                checked={visibleCols[c.key] !== false}
                onChange={(e) =>
                  setVisibleCols((prev) => ({ ...prev, [c.key]: e.target.checked }))
                }
              />
              {c.label}
            </label>
          ))}
        </div>
      )}

      <div className="ajv-legend">
        <span className="ajv-legend__item ajv-legend__item--draft">Unlocked + Unposted</span>
        <span className="ajv-legend__item ajv-legend__item--partial">Locked or Posted</span>
        <span className="ajv-legend__item ajv-legend__item--complete">Locked + Posted</span>
      </div>

      {loading && <PageLoader message={`Loading ${config.label.toLowerCase()}...`} />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && vouchers.length === 0 && (
        <EmptyState message={`No ${config.shortLabel} vouchers found for this financial year.`} />
      )}
      {!loading && !error && vouchers.length > 0 && filtered.length === 0 && (
        <EmptyState message="No vouchers match your search." />
      )}

      {!loading && !error && pageRows.length > 0 && (
        <>
          <div className="table-wrapper">
            <table className="data-table ajv-list-table">
              <thead>
                <tr>
                  {columns.map(({ key, label }) => (
                    <th key={key}>
                      <button
                        type="button"
                        className="data-table__sort-btn"
                        onClick={() => handleSort(key)}
                      >
                        {label}
                        {sortIndicator(key)}
                      </button>
                    </th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((row) => (
                  <tr
                    key={row.VrNo}
                    className={`data-table__row--clickable ${getVoucherRowStatusClass(row)}`}
                    onDoubleClick={() => handleOpenVoucher(row)}
                    title={row.IsLocked ? 'Voucher is locked' : 'Double-click to edit'}
                  >
                    {columns.map(({ key }) => (
                      <td key={key}>{renderCell(row, key)}</td>
                    ))}
                    <td>
                      <Button
                        type="button"
                        variant="ghost"
                        className="btn--sm"
                        onClick={(e) => handlePrintVoucher(row, e)}
                      >
                        Print
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid-pagination">
            <span className="grid-pagination__info">
              Showing {(currentPage - 1) * filters.pageSize + 1}–
              {Math.min(currentPage * filters.pageSize, filtered.length)} of {filtered.length}
            </span>
            <div className="grid-pagination__controls">
              <label className="grid-pagination__size">
                Rows
                <select
                  value={filters.pageSize}
                  onChange={(e) =>
                    setFilters((prev) => ({
                      ...prev,
                      pageSize: Number(e.target.value),
                      page: 1,
                    }))
                  }
                  className="form-field__input"
                >
                  {PAGE_SIZE_OPTIONS.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                disabled={currentPage <= 1}
                onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
              >
                Previous
              </button>
              <span className="grid-pagination__page">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                disabled={currentPage >= totalPages}
                onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      <ConfirmModal
        isOpen={Boolean(lockedVoucher)}
        title="Voucher Locked"
        message="This voucher is locked and cannot be edited."
        confirmLabel="OK"
        alertOnly
        onConfirm={dismissLockedModal}
        onCancel={dismissLockedModal}
      />

      <ReportPrintModal
        isOpen={printOpen}
        title={`${config.shortLabel} — ${printVoucher.header?.VrNoF || 'Voucher'}`}
        printElementId="voucher-print"
        printDisabled={printLoading || !printVoucher.header}
        onPrintError={showError}
        onClose={closePrint}
      >
        {printLoading && <PageLoader message="Loading voucher..." />}
        {!printLoading && printVoucher.header && (
          <VoucherPrintView
            header={printVoucher.header}
            lines={printVoucher.lines}
            config={config}
          />
        )}
      </ReportPrintModal>
    </div>
  )
}
