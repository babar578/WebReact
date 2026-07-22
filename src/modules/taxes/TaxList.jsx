import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTaxes } from '../../hooks/useTaxes'
import { ROUTES, taxRoutes } from '../../constants/routes'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import SetupRowActions from '../../components/common/SetupRowActions'
import { formatBoolean, formatText } from '../../utils/formatters'

const FILTER_STORAGE_KEY = 'tax_list_filters'
const PAGE_SIZE_OPTIONS = [10, 25, 50]

const SORTABLE_COLUMNS = [
  { key: 'TaxCode', label: 'Tax Code' },
  { key: 'TaxName', label: 'Tax Name' },
  { key: 'TaxPer', label: 'Tax Percentage' },
  { key: 'TaxType', label: 'Tax Type' },
  { key: 'IsActive', label: 'Is Active' },
]

function loadSavedFilters() {
  try {
    const raw = sessionStorage.getItem(FILTER_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return { search: '', sortKey: 'TaxCode', sortDir: 'asc', page: 1, pageSize: 10 }
}

/**
 * Tax List — CRUD reference module (mirrors CurrencyList / GradeList).
 *
 * List flow: useTaxes → GET GettSTI_TaxesAsync → search/sort/paginate
 * Delete: hidden until DeletetSTI_TaxesAsync API is available (taxService.deleteTax placeholder)
 *
 * Menu integration: Taxes menu murl maps to /setups/taxes via MENU_URL_MAP
 */
export default function TaxList() {
  const { taxes, loading, error, refresh } = useTaxes()

  const [filters, setFilters] = useState(loadSavedFilters)

  useEffect(() => {
    sessionStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filters))
  }, [filters])

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    let rows = taxes

    if (term) {
      rows = rows.filter((row) => {
        const haystack = [row.TaxCode, row.TaxName, row.TaxPer, row.TaxType, row.IsActive]
          .map((v) => String(v ?? '').toLowerCase())
          .join(' ')
        return haystack.includes(term)
      })
    }

    const { sortKey, sortDir } = filters
    rows = [...rows].sort((a, b) => {
      let av = a[sortKey]
      let bv = b[sortKey]

      if (sortKey === 'TaxCode' || sortKey === 'TaxPer') {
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
  }, [taxes, filters])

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

  const sortIndicator = (key) => {
    if (filters.sortKey !== key) return ''
    return filters.sortDir === 'asc' ? ' ▲' : ' ▼'
  }

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Tax Setup</h1>
          <p>Manage taxes via tSTI_Taxes API — GL account mapping per tax</p>
        </div>
        <Link to={ROUTES.TAX_CREATE}>
          <Button>Add Tax</Button>
        </Link>
      </header>

      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder="Search taxes..."
          value={filters.search}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))
          }
          aria-label="Search taxes"
        />
        <div className="grid-toolbar__actions">
          <Button type="button" variant="ghost" onClick={refresh} disabled={loading}>
            Refresh
          </Button>
        </div>
      </div>

      {loading && <PageLoader message="Loading taxes..." />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && taxes.length === 0 && (
        <EmptyState message="No taxes found. Add your first tax." />
      )}
      {!loading && !error && taxes.length > 0 && filtered.length === 0 && (
        <EmptyState message="No taxes match your search." />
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
                  <tr key={row.TaxCode}>
                    <td>{formatText(row.TaxCode)}</td>
                    <td>{formatText(row.TaxName)}</td>
                    <td>{formatText(row.TaxPer)}</td>
                    <td>{formatText(row.TaxType)}</td>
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
                        viewTo={taxRoutes.view(row.TaxCode)}
                        editTo={taxRoutes.edit(row.TaxCode)}
                        showDelete={false}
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
    </div>
  )
}
