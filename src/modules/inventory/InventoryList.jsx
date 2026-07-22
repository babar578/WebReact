import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useToast } from '../../context/ToastContext'
import { useSessionFy } from '../../hooks/useSessionFy'
import {
  getInventoryStoreByTranType,
  getInventoryStoreRoutes,
} from '../../constants/inventoryStoreRegistry'
import { getInventoryDocsService } from '../../services/inventoryDocsService'
import { useInvDocList } from '../../hooks/useInvDocs'
import { getInvDocRowStatusClass } from '../../models/InvDocModel'
import { recalcInvDocument } from '../../utils/invDocCalculations'
import Button from '../../components/common/Button'
import ConfirmModal from '../../components/common/ConfirmModal'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import { formatBoolean, formatDate, formatText } from '../../utils/formatters'
import { exportToCsv, exportToExcel } from '../../utils/gridExport'
import { getApiErrorMessage } from '../../utils/apiError'
import ReportPrintModal from '../reports/components/ReportPrintModal'
import GrtSourceStsPickerModal from './GrtSourceStsPickerModal'
import InventoryPrintView from './InventoryPrintView'

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]

const LIST_COLUMNS = [
  { key: 'InvDocNoF', label: 'Document #' },
  { key: 'InvDocDate', label: 'Document Date' },
  { key: 'StoreName', label: 'Store' },
  { key: 'StoreNameRef', label: 'Ref Store' },
  { key: 'CurName', label: 'Currency' },
  { key: 'IsLocked', label: 'Locked' },
]

function loadSavedFilters(storageKey) {
  try {
    const raw = sessionStorage.getItem(storageKey)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return { search: '', sortKey: 'InvDocDate', sortDir: 'desc', page: 1, pageSize: 25 }
}

export default function InventoryList() {
  const { pTranType } = useParams()
  const config = getInventoryStoreByTranType(pTranType)
  const navigate = useNavigate()
  const { showError } = useToast()
  const { fyCode } = useSessionFy()
  const routes = useMemo(
    () => (config ? getInventoryStoreRoutes(config.pTranType) : null),
    [config]
  )
  const service = useMemo(() => (config ? getInventoryDocsService(config) : null), [config])

  const { documents, loading, error, refresh } = useInvDocList(config, fyCode)
  const [filters, setFilters] = useState(() =>
    config ? loadSavedFilters(config.filterStorageKey) : loadSavedFilters('inventory_filters')
  )
  const [visibleCols, setVisibleCols] = useState(() =>
    Object.fromEntries(LIST_COLUMNS.map((c) => [c.key, c.key !== 'StoreNameRef']))
  )
  const [showColChooser, setShowColChooser] = useState(false)
  const [blockedDoc, setBlockedDoc] = useState(null)
  const [grtPickerOpen, setGrtPickerOpen] = useState(false)
  const [grtCandidates, setGrtCandidates] = useState([])
  const [grtLoading, setGrtLoading] = useState(false)
  const [printOpen, setPrintOpen] = useState(false)
  const [printLoading, setPrintLoading] = useState(false)
  const [printDoc, setPrintDoc] = useState({ header: null, lines: [] })

  useEffect(() => {
    if (config?.requiresFromToStores) {
      setVisibleCols((prev) => ({ ...prev, StoreNameRef: true }))
    }
  }, [config])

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
    let rows = documents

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
      if (sortKey === 'IsLocked' || sortKey === 'IsPosted') {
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
  }, [documents, filters, sortableKeys])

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

  const canEdit = (row) => !row.IsLocked && !row.IsPosted

  const handlePrintDoc = useCallback(
    async (row) => {
      if (!service) return
      setPrintOpen(true)
      setPrintLoading(true)
      setPrintDoc({ header: row, lines: [] })
      try {
        const data = await service.getByInvDocNo(row.InvDocNo, fyCode)
        const { lines: calcLines } = recalcInvDocument(data.lines, data.header)
        setPrintDoc({ header: data.header, lines: calcLines })
      } catch (err) {
        showError(getApiErrorMessage(err, 'Failed to load document for print'))
        setPrintOpen(false)
      } finally {
        setPrintLoading(false)
      }
    },
    [service, fyCode, showError]
  )

  const handleOpenDoc = useCallback(
    (row) => {
      handlePrintDoc(row)
    },
    [handlePrintDoc]
  )

  const handleEditDoc = useCallback(
    (row) => {
      if (!routes) return
      if (!canEdit(row)) {
        setBlockedDoc(row)
        return
      }
      navigate(routes.edit(row.InvDocNo))
    },
    [navigate, routes]
  )

  const openCreate = async () => {
    if (!config || !routes || !service) return
    if (config.requiresSourceDoc) {
      setGrtLoading(true)
      setGrtPickerOpen(true)
      try {
        const locked = await service.getLockedStsHeaders(fyCode)
        setGrtCandidates(locked)
      } catch (err) {
        showError(getApiErrorMessage(err, 'Failed to load locked store transfers'))
        setGrtPickerOpen(false)
      } finally {
        setGrtLoading(false)
      }
      return
    }
    navigate(routes.add)
  }

  const pickGrtSource = (row) => {
    setGrtPickerOpen(false)
    navigate(routes.addFromSource(row.InvDocNo))
  }

  const handleExportCsv = () => {
    if (!config) return
    try {
      exportToCsv(`${config.pTranType}-inventory-fy${fyCode}`, columns, filtered)
    } catch (err) {
      showError(getApiErrorMessage(err, 'Export failed'))
    }
  }

  const handleExportExcel = () => {
    if (!config) return
    try {
      exportToExcel(`${config.pTranType}-inventory-fy${fyCode}`, columns, filtered)
    } catch (err) {
      showError(getApiErrorMessage(err, 'Export failed'))
    }
  }

  const sortIndicator = (key) => {
    if (filters.sortKey !== key) return ''
    return filters.sortDir === 'asc' ? ' ▲' : ' ▼'
  }

  const renderCell = (row, key) => {
    if (key === 'IsLocked' || key === 'IsPosted') {
      return (
        <span className={`badge ${row[key] ? 'badge--success' : 'badge--muted'}`}>
          {formatBoolean(row[key])}
        </span>
      )
    }
    if (key.includes('Date')) return formatDate(row[key])
    return formatText(row[key])
  }

  if (!config) {
    return <PageError message={`Unknown inventory type: ${pTranType}`} />
  }

  const listTitle = `${config.ttCode} - ${config.label}`

  return (
    <div className="page page--ajv">
      <header className="page__header page__header--row">
        <div>
          <h1>{listTitle}</h1>
        </div>
        <Button type="button" onClick={openCreate}>
          + Create New
        </Button>
      </header>

      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder="Search documents..."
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

      {loading && <PageLoader message={`Loading ${config.label}…`} />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && documents.length === 0 && (
        <EmptyState message={`No ${config.shortLabel} documents found for this financial year.`} />
      )}
      {!loading && !error && documents.length > 0 && filtered.length === 0 && (
        <EmptyState message="No documents match your search." />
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
                    key={row.InvDocNo}
                    className={`data-table__row--clickable ${getInvDocRowStatusClass(row)}`}
                    onDoubleClick={() => handleOpenDoc(row)}
                    title="Double-click to print preview"
                  >
                    {columns.map(({ key }) => (
                      <td key={key}>{renderCell(row, key)}</td>
                    ))}
                    <td>
                      {canEdit(row) ? (
                        <Button
                          type="button"
                          variant="ghost"
                          className="btn--sm"
                          onClick={() => handleEditDoc(row)}
                        >
                          Edit
                        </Button>
                      ) : (
                        <Button
                          type="button"
                          variant="ghost"
                          className="btn--sm"
                          onClick={() => setBlockedDoc(row)}
                        >
                          View
                        </Button>
                      )}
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

      <ConfirmModal
        isOpen={Boolean(blockedDoc)}
        title="Cannot edit"
        message={
          blockedDoc?.IsPosted
            ? 'This document is posted and cannot be edited.'
            : 'This document is locked and cannot be edited.'
        }
        confirmLabel="OK"
        alertOnly
        onConfirm={() => setBlockedDoc(null)}
        onCancel={() => setBlockedDoc(null)}
      />

      <GrtSourceStsPickerModal
        isOpen={grtPickerOpen}
        candidates={grtCandidates}
        loading={grtLoading}
        onSelect={pickGrtSource}
        onClose={() => setGrtPickerOpen(false)}
      />

      <ReportPrintModal
        isOpen={printOpen}
        title={`${config?.shortLabel || 'Document'} — ${printDoc.header?.InvDocNoF || ''}`}
        printElementId="inventory-doc-print"
        printDisabled={printLoading || !printDoc.header}
        onPrintError={showError}
        onClose={() => setPrintOpen(false)}
      >
        {printLoading && <PageLoader message="Loading document…" />}
        {!printLoading && printDoc.header && (
          <InventoryPrintView header={printDoc.header} lines={printDoc.lines} config={config} />
        )}
      </ReportPrintModal>
    </div>
  )
}
