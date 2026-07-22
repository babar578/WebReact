import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useShopParameters } from '../../hooks/useShopParameters'
import { shopParameterService } from '../../services/shopParameterService'
import { useAuth } from '../../context/AuthContext'
import {
  getShopParameterConfigBySlug,
  shopParameterRoutes,
} from '../../constants/shopParameterTypes'
import ConfirmModal from '../../components/common/ConfirmModal'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import SetupRowActions from '../../components/common/SetupRowActions'
import { formatBoolean, formatText } from '../../utils/formatters'
import { getApiErrorMessage } from '../../utils/apiError'

const PAGE_SIZE_OPTIONS = [10, 25, 50]

const SORTABLE_COLUMNS = [
  { key: 'PrmCode', label: 'Code' },
  { key: 'PrmName', label: 'Name' },
  { key: 'PrmType', label: 'Parameter Type' },
  { key: 'IsActive', label: 'Is Active' },
]

function filterStorageKey(paramSlug) {
  return `shop_parameter_list_filters_${paramSlug}`
}

function loadSavedFilters(paramSlug) {
  try {
    const raw = sessionStorage.getItem(filterStorageKey(paramSlug))
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return { search: '', sortKey: 'PrmCode', sortDir: 'asc', page: 1, pageSize: 10 }
}

/**
 * Generic Shop Parameter List — ONE component for all seven setup menus.
 *
 * CRUD workflow:
 *   1. useShopParameters(prmType) → GET GettST_PrmsAsync → filter by prmType
 *   2. Client-side search, sort, pagination on filtered grid
 *   3. Edit/View navigate to /shop-parameters/:paramSlug/edit|view/:id
 *   4. Delete → POST DeletetST_PrmsAsync → refresh grid
 *
 * Route mapping:
 *   :paramSlug from URL → getShopParameterConfigBySlug → prmType + page title
 */
export default function ShopParameterList() {
  const { paramSlug } = useParams()
  const config = getShopParameterConfigBySlug(paramSlug)
  const routes = config ? shopParameterRoutes(config.slug) : null

  const { user } = useAuth()
  const { parameters, loading, error, refresh } = useShopParameters(config?.prmType)

  const [filters, setFilters] = useState(() => loadSavedFilters(paramSlug ?? ''))
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  useEffect(() => {
    if (paramSlug) {
      setFilters(loadSavedFilters(paramSlug))
    }
  }, [paramSlug])

  useEffect(() => {
    if (paramSlug) {
      sessionStorage.setItem(filterStorageKey(paramSlug), JSON.stringify(filters))
    }
  }, [filters, paramSlug])

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    let rows = parameters

    if (term) {
      rows = rows.filter((row) => {
        const haystack = [row.PrmCode, row.PrmName, row.PrmType, row.IsActive]
          .map((v) => String(v ?? '').toLowerCase())
          .join(' ')
        return haystack.includes(term)
      })
    }

    const { sortKey, sortDir } = filters
    rows = [...rows].sort((a, b) => {
      let av = a[sortKey]
      let bv = b[sortKey]

      if (sortKey === 'PrmCode') {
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
  }, [parameters, filters])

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
      await shopParameterService.deleteParameter(deleteTarget.PrmCode, deleteTarget, user)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      setDeleteError(getApiErrorMessage(err, `Failed to delete ${config?.label ?? 'parameter'}`))
    } finally {
      setDeleting(false)
    }
  }

  const sortIndicator = (key) => {
    if (filters.sortKey !== key) return ''
    return filters.sortDir === 'asc' ? ' ▲' : ' ▼'
  }

  if (!config || !routes) {
    return (
      <div className="page">
        <PageError message="Invalid shop parameter type. Please use a valid menu link." />
      </div>
    )
  }

  const entityLabel = config.label.toLowerCase()

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>{config.title}</h1>
          <p>
            Manage {entityLabel} parameters via tST_Prms API — prmType: {config.prmType}
          </p>
        </div>
        <Link to={routes.create}>
          <Button>Add {config.label}</Button>
        </Link>
      </header>

      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder={`Search ${entityLabel}...`}
          value={filters.search}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))
          }
          aria-label={`Search ${entityLabel}`}
        />
        <div className="grid-toolbar__actions">
          <Button type="button" variant="ghost" onClick={refresh} disabled={loading}>
            Refresh
          </Button>
        </div>
      </div>

      {deleteError && <div className="alert alert--error">{deleteError}</div>}

      {loading && <PageLoader message={`Loading ${entityLabel}...`} />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && parameters.length === 0 && (
        <EmptyState message={`No ${entityLabel} records found. Add your first ${entityLabel}.`} />
      )}
      {!loading && !error && parameters.length > 0 && filtered.length === 0 && (
        <EmptyState message={`No ${entityLabel} records match your search.`} />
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
                  <tr key={row.PrmCode}>
                    <td>{formatText(row.PrmCode)}</td>
                    <td>{formatText(row.PrmName)}</td>
                    <td>{formatText(row.PrmType)}</td>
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
                        viewTo={routes.view(row.PrmCode)}
                        editTo={routes.edit(row.PrmCode)}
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
        title={`Delete ${config.label}`}
        message={`Are you sure you want to delete this ${entityLabel}?`}
        confirmLabel={deleting ? 'Processing...' : 'Delete'}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
