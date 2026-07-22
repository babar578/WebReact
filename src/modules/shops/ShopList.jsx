import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useShops } from '../../hooks/useShops'
import { shopService } from '../../services/shopService'
import { shopLookupService } from '../../services/shopLookupService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES, shopRoutes } from '../../constants/routes'
import ConfirmModal from '../../components/common/ConfirmModal'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import SetupRowActions from '../../components/common/SetupRowActions'
import { formatBoolean, formatText } from '../../utils/formatters'

const FILTER_STORAGE_KEY = 'shop_list_filters'
const PAGE_SIZE_OPTIONS = [10, 25, 50]

const SORTABLE_COLUMNS = [
  { key: 'ShopCode', label: 'Shop Code' },
  { key: 'ShopName', label: 'Shop Name' },
  { key: 'ParentShopName', label: 'Parent Shop' },
  { key: 'GLCL4Name', label: 'GL Account Name' },
  { key: 'IsActive', label: 'Is Active' },
]

function loadSavedFilters() {
  try {
    const raw = sessionStorage.getItem(FILTER_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return { search: '', sortKey: 'ShopCode', sortDir: 'asc', page: 1, pageSize: 10 }
}

/**
 * Shop List — CRUD reference module (mirrors CurrencyList / GradeList).
 *
 * List flow: useShops → GET GettST_ShopsAsync → search/sort/paginate
 * Delete flow: ConfirmModal → POST DeletetST_ShopsAsync → refresh
 *
 * Menu integration: Shops menu murl maps to /setups/shops via MENU_URL_MAP
 */
export default function ShopList() {
  const { user } = useAuth()
  const { shops, loading, error, refresh } = useShops()

  const [filters, setFilters] = useState(loadSavedFilters)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  useEffect(() => {
    sessionStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filters))
  }, [filters])

  const rowsWithParent = useMemo(
    () =>
      shops.map((shop) => ({
        ...shop,
        ParentShopName: shopLookupService.resolveParentShopName(shop.MShopCode, shops),
      })),
    [shops]
  )

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    let rows = rowsWithParent

    if (term) {
      rows = rows.filter((row) => {
        const haystack = [
          row.ShopCode,
          row.ShopName,
          row.ParentShopName,
          row.GLCL4Name,
          row.IsActive,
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

      if (sortKey === 'ShopCode') {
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
  }, [rowsWithParent, filters])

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
      await shopService.deleteShop(deleteTarget.ShopCode, deleteTarget, user)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to delete shop'
      setDeleteError(typeof message === 'string' ? message : 'Failed to delete shop')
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
          <h1>Shop Setup</h1>
          <p>Manage shops via tST_Shops API — GL account and parent shop hierarchy</p>
        </div>
        <Link to={ROUTES.SHOP_CREATE}>
          <Button>Add Shop</Button>
        </Link>
      </header>

      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder="Search shops..."
          value={filters.search}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))
          }
          aria-label="Search shops"
        />
        <div className="grid-toolbar__actions">
          <Button type="button" variant="ghost" onClick={refresh} disabled={loading}>
            Refresh
          </Button>
        </div>
      </div>

      {deleteError && <div className="alert alert--error">{deleteError}</div>}

      {loading && <PageLoader message="Loading shops..." />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && shops.length === 0 && (
        <EmptyState message="No shops found. Add your first shop." />
      )}
      {!loading && !error && shops.length > 0 && filtered.length === 0 && (
        <EmptyState message="No shops match your search." />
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
                  <tr key={row.ShopCode}>
                    <td>{formatText(row.ShopCode)}</td>
                    <td>{formatText(row.ShopName)}</td>
                    <td>{formatText(row.ParentShopName) || '—'}</td>
                    <td>{formatText(row.GLCL4Name) || '—'}</td>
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
                        viewTo={shopRoutes.view(row.ShopCode)}
                        editTo={shopRoutes.edit(row.ShopCode)}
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
        title="Delete Shop"
        message="Are you sure you want to delete this shop?"
        confirmLabel={deleting ? 'Processing...' : 'Yes'}
        cancelLabel="No"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}
