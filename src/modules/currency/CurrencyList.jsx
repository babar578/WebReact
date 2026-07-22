import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useCurrencies } from '../../hooks/useCurrencies'
import { currencyService } from '../../services/currencyService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES, currencyRoutes } from '../../constants/routes'
import ConfirmModal from '../../components/common/ConfirmModal'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import SetupRowActions from '../../components/common/SetupRowActions'
import { formatBoolean, formatDate, formatNumber, formatText } from '../../utils/formatters'

/** sessionStorage key — persists list filters when navigating to edit/view and back */
const FILTER_STORAGE_KEY = 'currency_list_filters'

const PAGE_SIZE_OPTIONS = [10, 25, 50]

const SORTABLE_COLUMNS = [
  { key: 'CurCode', label: 'Currency Code' },
  { key: 'CurName', label: 'Currency Name' },
  { key: 'CurAbbr', label: 'Currency Abbreviation' },
  { key: 'ExRate', label: 'Exchange Rate' },
  { key: 'ExRateDate', label: 'Exchange Rate Date' },
  { key: 'IsActive', label: 'Is Active' },
]

function loadSavedFilters() {
  try {
    const raw = sessionStorage.getItem(FILTER_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return { search: '', sortKey: 'CurCode', sortDir: 'asc', page: 1, pageSize: 10 }
}

/**
 * Currency List — reference implementation for setup modules.
 *
 * List flow:
 *   1. useCurrencies → currencyService.getCurrencies() → GET GettST_CurAsync
 *   2. Client-side search, sort, pagination on returned grid
 *   3. Edit/View navigate to /setups/currency/edit|view/:id
 *   4. Delete opens ConfirmModal → DELETE DeletetSC_CurAsync → refresh grid
 *
 * Menu integration:
 *   Dynamic menu item "Currency" (murl /Setups/SetupCurrencies) maps to /setups/currency
 *   via MENU_URL_MAP in constants/routes.js — no sidebar code changes required.
 */
export default function CurrencyList() {
  const { user } = useAuth()
  const { currencies, loading, error, refresh } = useCurrencies()

  const [filters, setFilters] = useState(loadSavedFilters)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  // Persist filters when navigating away (e.g. back from edit)
  useEffect(() => {
    sessionStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filters))
  }, [filters])

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    let rows = currencies

    if (term) {
      rows = rows.filter((row) => {
        const haystack = [
          row.CurCode,
          row.CurName,
          row.CurAbbr,
          row.ExRate,
          row.ExRateDate,
        ]
          .map((v) => String(v ?? '').toLowerCase())
          .join(' ')
        return haystack.includes(term)
      })
    }

    const { sortKey, sortDir } = filters
    rows = [...rows].sort((a, b) => {
      let av = a[sortKey]
      let bv = b[sortKey]

      if (sortKey === 'ExRate') {
        av = Number(av) || 0
        bv = Number(bv) || 0
      } else if (sortKey === 'CurCode') {
        av = Number(av) || 0
        bv = Number(bv) || 0
      } else if (sortKey === 'IsActive') {
        av = av ? 1 : 0
        bv = bv ? 1 : 0
      } else {
        av = String(av ?? '').toLowerCase()
        bv = String(bv ?? '').toLowerCase()
      }

      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })

    return rows
  }, [currencies, filters])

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

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await currencyService.deleteCurrency(deleteTarget.CurCode, deleteTarget, user)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to delete currency'
      setDeleteError(typeof message === 'string' ? message : 'Failed to delete currency')
    } finally {
      setDeleting(false)
    }
  }

  const sortIndicator = (key) => {
    if (filters.sortKey !== key) return ''
    return filters.sortDir === 'asc' ? ' ▲' : ' ▼'
  }

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Currency Setup</h1>
          <p>Manage currencies via tST_Curs API — reference module for future setups</p>
        </div>
        <Link to={ROUTES.CURRENCY_CREATE}>
          <Button>Add Currency</Button>
        </Link>
      </header>

      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder="Search currencies..."
          value={filters.search}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))
          }
          aria-label="Search currencies"
        />
        <div className="grid-toolbar__actions">
          <Button type="button" variant="ghost" onClick={refresh} disabled={loading}>
            Refresh
          </Button>
        </div>
      </div>

      {deleteError && <div className="alert alert--error">{deleteError}</div>}

      {loading && <PageLoader message="Loading currencies..." />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && currencies.length === 0 && (
        <EmptyState message="No currencies found. Add your first currency." />
      )}
      {!loading && !error && currencies.length > 0 && filtered.length === 0 && (
        <EmptyState message="No currencies match your search." />
      )}

      {!loading && !error && pageRows.length > 0 && (
        <>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  {SORTABLE_COLUMNS.map(({ key, label }) => (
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
                  <tr key={row.CurCode}>
                    <td>{formatText(row.CurCode)}</td>
                    <td>{formatText(row.CurName)}</td>
                    <td>{formatText(row.CurAbbr)}</td>
                    <td>{formatNumber(row.ExRate)}</td>
                    <td>{formatDate(row.ExRateDate)}</td>
                    <td>
                      <span
                        className={`badge ${row.IsActive ? 'badge--success' : 'badge--muted'}`}
                      >
                        {formatBoolean(row.IsActive)}
                      </span>
                    </td>
                    <td className="data-table__actions">
                      <SetupRowActions
                        isLocked={row.IsLocked}
                        viewTo={currencyRoutes.view(row.CurCode)}
                        editTo={currencyRoutes.edit(row.CurCode)}
                        onDelete={() => {
                          setDeleteError(null)
                          setDeleteTarget(row)
                        }}
                      />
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
        isOpen={Boolean(deleteTarget)}
        title="Delete Currency"
        message="Are you sure you want to delete this currency?"
        confirmLabel={deleting ? 'Processing...' : 'Delete'}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
