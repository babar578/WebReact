import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useToast } from '../../context/ToastContext'
import { useAuth } from '../../context/AuthContext'
import { useSessionFy } from '../../hooks/useSessionFy'
import { getSpModule } from '../../constants/spModule'
import { getPurchaseRowStatusClass } from '../../models/PurchaseModel'
import Button from '../../components/common/Button'
import ConfirmModal from '../../components/common/ConfirmModal'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import { formatBoolean, formatDate, formatNumber, formatText } from '../../utils/formatters'
import { exportToCsv, exportToExcel } from '../../utils/gridExport'
import { getApiErrorMessage } from '../../utils/apiError'
import { useSpPrint } from '../../hooks/useSpPrint'
import ReportPrintModal from '../reports/components/ReportPrintModal'
import SpInvoicePrintView from '../reports/components/SpInvoicePrintView'

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]

const BASE_LIST_COLUMNS = [
  { key: 'SPInvNoF', label: 'Invoice #' },
  { key: 'SPInvDate', label: 'Invoice Date' },
  { key: 'DocNo', label: 'Doc No' },
  { key: 'GLCL4Name', label: 'Supplier', labelKey: 'party' },
  { key: 'StoreName', label: 'Store' },
  { key: 'CurName', label: 'Currency' },
  { key: 'xAmtNet', label: 'Amount' },
  { key: 'FreightM', label: 'Freight' },
  { key: 'IsCash', label: 'Cash' },
  { key: 'IsLocked', label: 'Locked' },
  { key: 'IsPosted', label: 'Posted' },
]

function buildListColumns(labels) {
  return BASE_LIST_COLUMNS.map((col) =>
    col.labelKey && labels[col.labelKey] ? { ...col, label: labels[col.labelKey] } : col
  )
}

function loadSavedFilters(storageKey) {
  try {
    const raw = sessionStorage.getItem(storageKey)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return { search: '', sortKey: 'SPInvDate', sortDir: 'desc', page: 1, pageSize: 25 }
}

/**
 * Purchase or sale invoice list — same layout and behaviour as AJV VoucherList.
 * @param {{ moduleKind?: 'purchase' | 'sale' }} props
 */
export default function PurchaseList({ moduleKind = 'purchase' }) {
  const spModule = useMemo(() => getSpModule(moduleKind), [moduleKind])
  const { pTranType } = useParams()
  const config = spModule.getByTranType(pTranType)
  const listColumns = useMemo(() => buildListColumns(spModule.labels), [spModule.labels])
  const sortableKeys = useMemo(() => listColumns.map((c) => c.key), [listColumns])
  const navigate = useNavigate()
  const { showError } = useToast()
  const { user } = useAuth()
  const { fyCode } = useSessionFy()
  const shopCode = Number(user?.shopCode ?? user?.ShopCode ?? user?.UShopCode) || 0
  const routes = useMemo(
    () => (config ? spModule.getRoutes(config.pTranType) : null),
    [config, spModule]
  )
  const service = useMemo(
    () => (config ? spModule.getService(config) : null),
    [config, spModule]
  )

  const { invoices, loading, error, refresh } = spModule.useList(config, fyCode, shopCode)
  const {
    printOpen,
    printLoading,
    printDoc,
    closePrint,
    openPrintBySpInvNo,
  } = useSpPrint(config, service)
  const [filters, setFilters] = useState(() =>
    config ? loadSavedFilters(config.filterStorageKey) : loadSavedFilters('purchase_filters')
  )
  const [visibleCols, setVisibleCols] = useState(() =>
    Object.fromEntries(listColumns.map((c) => [c.key, true]))
  )
  const [showColChooser, setShowColChooser] = useState(false)
  const [lockedInvoice, setLockedInvoice] = useState(null)

  const handleOpenInvoice = useCallback(
    (row) => {
      if (!routes) return
      if (row.IsLocked) {
        setLockedInvoice(row)
        return
      }
      navigate(routes.edit(row.SPInvNo))
    },
    [navigate, routes]
  )

  const dismissLockedModal = useCallback(() => setLockedInvoice(null), [])

  const handlePrintInvoice = useCallback(
    (row, e) => {
      e?.stopPropagation?.()
      openPrintBySpInvNo(row.SPInvNo, fyCode, shopCode, row)
    },
    [openPrintBySpInvNo, fyCode, shopCode]
  )

  useEffect(() => {
    if (config) {
      sessionStorage.setItem(config.filterStorageKey, JSON.stringify(filters))
    }
  }, [filters, config])

  const columns = useMemo(
    () => listColumns.filter((c) => visibleCols[c.key] !== false),
    [listColumns, visibleCols]
  )

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    let rows = invoices

    if (term) {
      rows = rows.filter((row) =>
        sortableKeys.map((k) => String(row[k] ?? '').toLowerCase())
          .join(' ')
          .includes(term)
      )
    }

    const { sortKey, sortDir } = filters
    rows = [...rows].sort((a, b) => {
      let av = a[sortKey]
      let bv = b[sortKey]

      if (['xAmtNet', 'ExRate', 'SPInvNo', 'FreightM'].includes(sortKey)) {
        av = Number(av) || 0
        bv = Number(bv) || 0
      } else if (sortKey === 'IsPosted' || sortKey === 'IsLocked' || sortKey === 'IsCash') {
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
  }, [invoices, filters, sortableKeys])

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
    if (!config) return
    try {
      exportToCsv(`${config.pTranType}-${spModule.labels.exportSuffix}-fy${fyCode}`, columns, filtered)
    } catch (err) {
      showError(getApiErrorMessage(err, 'Export failed'))
    }
  }

  const handleExportExcel = () => {
    if (!config) return
    try {
      exportToExcel(`${config.pTranType}-${spModule.labels.exportSuffix}-fy${fyCode}`, columns, filtered)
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
    if (key === 'IsCash') {
      return (
        <span className={`badge ${row[key] ? 'badge--success' : 'badge--muted'}`}>
          {row[key] ? 'Cash' : 'Credit'}
        </span>
      )
    }
    if (key === 'xAmtNet' || key === 'ExRate' || key === 'FreightM') {
      return formatNumber(row[key])
    }
    if (key.includes('Date')) return formatDate(row[key])
    return formatText(row[key])
  }

  if (!config) {
    return <PageError message={`Unknown ${spModule.labels.unknownType} type: ${pTranType}`} />
  }

  const listTitle = `${config.shortLabel} — ${config.label}`
  const createLabel = config.isReturn ? 'Add Return' : 'Add Invoice'

  return (
    <div className="page page--ajv">
      <header className="page__header page__header--row">
        <div>
          <h1>{listTitle}</h1>
        </div>
        <Link to={routes.add}>
          <Button>{createLabel}</Button>
        </Link>
      </header>

      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder="Search invoices..."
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
          {listColumns.map((c) => (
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
      {!loading && !error && invoices.length === 0 && (
        <EmptyState message={`No ${config.shortLabel} invoices found for this financial year.`} />
      )}
      {!loading && !error && invoices.length > 0 && filtered.length === 0 && (
        <EmptyState message="No invoices match your search." />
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
                    key={row.SPInvNo}
                    className={`data-table__row--clickable ${getPurchaseRowStatusClass(row)}`}
                    onDoubleClick={() => handleOpenInvoice(row)}
                    title={row.IsLocked ? 'Invoice is locked' : 'Double-click to edit'}
                  >
                    {columns.map(({ key }) => (
                      <td key={key}>{renderCell(row, key)}</td>
                    ))}
                    <td>
                      <Button
                        type="button"
                        variant="ghost"
                        className="btn--sm"
                        onClick={(e) => handlePrintInvoice(row, e)}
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
        isOpen={Boolean(lockedInvoice)}
        title="Invoice Locked"
        message="This invoice is locked and cannot be edited."
        confirmLabel="OK"
        alertOnly
        onConfirm={dismissLockedModal}
        onCancel={dismissLockedModal}
      />

      <ReportPrintModal
        isOpen={printOpen}
        title={`${config?.shortLabel || 'Invoice'} — ${printDoc.header?.SPInvNoF || ''}`}
        printElementId="sp-invoice-print"
        printDisabled={printLoading || !printDoc.header}
        onPrintError={showError}
        onClose={closePrint}
      >
        {printLoading && <PageLoader message="Loading invoice..." />}
        {!printLoading && printDoc.header && (
          <SpInvoicePrintView
            header={printDoc.header}
            lines={printDoc.lines}
            config={config}
            partyLabel={spModule.labels.party}
          />
        )}
      </ReportPrintModal>
    </div>
  )
}
