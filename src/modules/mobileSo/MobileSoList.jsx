import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useToast } from '../../context/ToastContext'
import {
  getMobileSoByTranType,
  getMobileSoRoutes,
} from '../../constants/mobileSoRegistry'
import { getMobileSoService } from '../../services/mobileSoService'
import { useMobileSoList } from '../../hooks/useMobileSo'
import { getMobileSoRowStatusClass } from '../../models/MobileSoModel'
import Button from '../../components/common/Button'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import { formatBoolean, formatDate, formatNumber, formatText } from '../../utils/formatters'
import { exportToCsv, exportToExcel } from '../../utils/gridExport'
import { getApiErrorMessage } from '../../utils/apiError'
import ReportPrintModal from '../reports/components/ReportPrintModal'
import MobileSoPrintView from './MobileSoPrintView'

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]

const LIST_COLUMNS = [
  { key: 'SONoF', label: 'Sales Order No' },
  { key: 'SODate', label: 'Order Date' },
  { key: 'MShopName', label: 'Shop Name' },
  { key: 'UName', label: 'Salesman/User' },
  { key: 'CurName', label: 'Currency' },
  { key: 'ExRate', label: 'Exchange Rate' },
  { key: 'xAmtGrossTotal', label: 'Gross Amount' },
  { key: 'QtyTotal', label: 'Quantity' },
  { key: 'Remarks', label: 'Remarks' },
  { key: 'IsLocked', label: 'Lock Status' },
  { key: 'Latitude', label: 'Latitude' },
  { key: 'Longitude', label: 'Longitude' },
]

function loadSavedFilters(storageKey) {
  try {
    const raw = sessionStorage.getItem(storageKey)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return { search: '', sortKey: 'SODate', sortDir: 'desc', page: 1, pageSize: 25 }
}

export default function MobileSoList() {
  const { pTranType } = useParams()
  const config = getMobileSoByTranType(pTranType)
  const navigate = useNavigate()
  const { showError } = useToast()
  const routes = useMemo(
    () => (config ? getMobileSoRoutes(config.pTranType) : null),
    [config]
  )
  const service = useMemo(() => (config ? getMobileSoService(config) : null), [config])

  const { orders, loading, error, refresh } = useMobileSoList(config)
  const [filters, setFilters] = useState(() =>
    config ? loadSavedFilters(config.filterStorageKey) : loadSavedFilters('mobile_so_filters')
  )
  const [visibleCols, setVisibleCols] = useState(() =>
    Object.fromEntries(LIST_COLUMNS.map((c) => [c.key, true]))
  )
  const [showColChooser, setShowColChooser] = useState(false)
  const [printOpen, setPrintOpen] = useState(false)
  const [printLoading, setPrintLoading] = useState(false)
  const [printDoc, setPrintDoc] = useState({ header: null, lines: [] })

  useEffect(() => {
    if (config) {
      sessionStorage.setItem(config.filterStorageKey, JSON.stringify(filters))
    }
  }, [filters, config])

  const columns = useMemo(
    () => LIST_COLUMNS.filter((c) => visibleCols[c.key] !== false),
    [visibleCols]
  )
  const sortableKeys = useMemo(() => LIST_COLUMNS.map((c) => c.key), [])

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    let rows = orders

    if (term) {
      rows = rows.filter((row) =>
        sortableKeys
          .map((k) => String(row[k] ?? '').toLowerCase())
          .join(' ')
          .includes(term)
      )
    }

    const { sortKey, sortDir } = filters
    rows = [...rows].sort((a, b) => {
      let av = a[sortKey]
      let bv = b[sortKey]
      if (sortKey === 'IsLocked') {
        av = av ? 1 : 0
        bv = bv ? 1 : 0
      } else if (
        sortKey === 'ExRate' ||
        sortKey === 'xAmtGrossTotal' ||
        sortKey === 'QtyTotal' ||
        sortKey === 'Latitude' ||
        sortKey === 'Longitude'
      ) {
        av = Number(av) || 0
        bv = Number(bv) || 0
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
  }, [orders, filters, sortableKeys])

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

  const handleViewDetails = useCallback(
    (row) => {
      if (!routes) return
      navigate(routes.detail(row.SONo))
    },
    [navigate, routes]
  )

  const handlePrintDoc = useCallback(
    async (row) => {
      if (!service) return
      setPrintOpen(true)
      setPrintLoading(true)
      setPrintDoc({ header: row, lines: [] })
      try {
        const data = await service.getBySONo(row.SONo)
        setPrintDoc({ header: data.header, lines: data.lines })
      } catch (err) {
        showError(getApiErrorMessage(err, 'Failed to load order for print'))
        setPrintOpen(false)
      } finally {
        setPrintLoading(false)
      }
    },
    [service, showError]
  )

  const handleExportCsv = () => {
    if (!config) return
    try {
      exportToCsv(`${config.pTranType}-mobile-so`, columns, filtered)
    } catch (err) {
      showError(getApiErrorMessage(err, 'Export failed'))
    }
  }

  const handleExportExcel = () => {
    if (!config) return
    try {
      exportToExcel(`${config.pTranType}-mobile-so`, columns, filtered)
    } catch (err) {
      showError(getApiErrorMessage(err, 'Export failed'))
    }
  }

  const sortIndicator = (key) => {
    if (filters.sortKey !== key) return ''
    return filters.sortDir === 'asc' ? ' ▲' : ' ▼'
  }

  const renderCell = (row, key) => {
    if (key === 'IsLocked') {
      return (
        <span className={`badge ${row[key] ? 'badge--success' : 'badge--muted'}`}>
          {formatBoolean(row[key])}
        </span>
      )
    }
    if (key.includes('Date')) return formatDate(row[key])
    if (
      key === 'ExRate' ||
      key === 'xAmtGrossTotal' ||
      key === 'QtyTotal' ||
      key === 'Latitude' ||
      key === 'Longitude'
    ) {
      return formatNumber(row[key])
    }
    return formatText(row[key])
  }

  if (!config) {
    return <PageError message={`Unknown mobile sales order type: ${pTranType}`} />
  }

  const listTitle = `${config.ttCode} - ${config.label}`

  return (
    <div className="page page--ajv">
      <header className="page__header page__header--row">
        <div>
          <h1>{listTitle}</h1>
        </div>
      </header>

      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder="Search sales orders..."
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
        <span className="ajv-legend__item ajv-legend__item--draft">Unlocked</span>
        <span className="ajv-legend__item ajv-legend__item--partial">Locked</span>
      </div>

      {loading && <PageLoader message={`Loading ${config.label}…`} />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && orders.length === 0 && (
        <EmptyState message="No mobile sales orders found." />
      )}
      {!loading && !error && orders.length > 0 && filtered.length === 0 && (
        <EmptyState message="No orders match your search." />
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
                    key={row.SONo}
                    className={`data-table__row--clickable ${getMobileSoRowStatusClass(row)}`}
                    onDoubleClick={() => handleViewDetails(row)}
                    title="Double-click to view details"
                  >
                    {columns.map(({ key }) => (
                      <td key={key}>{renderCell(row, key)}</td>
                    ))}
                    <td>
                      <Button
                        type="button"
                        variant="ghost"
                        className="btn--sm"
                        onClick={() => handleViewDetails(row)}
                      >
                        View Details
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        className="btn--sm"
                        onClick={() => handlePrintDoc(row)}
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

      <ReportPrintModal
        isOpen={printOpen}
        title={`${config?.shortLabel || 'SO'} — ${printDoc.header?.SONoF || ''}`}
        printElementId="mobile-so-print"
        printDisabled={printLoading || !printDoc.header}
        onPrintError={showError}
        onClose={() => setPrintOpen(false)}
      >
        {printLoading && <PageLoader message="Loading order…" />}
        {!printLoading && printDoc.header && (
          <MobileSoPrintView
            header={printDoc.header}
            lines={printDoc.lines}
            config={config}
            variant="order"
          />
        )}
      </ReportPrintModal>
    </div>
  )
}
