import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useGrades } from '../../hooks/useGrades'
import { gradeService } from '../../services/gradeService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES, gradeRoutes } from '../../constants/routes'
import ConfirmModal from '../../components/common/ConfirmModal'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import SetupRowActions from '../../components/common/SetupRowActions'
import { formatBoolean, formatText } from '../../utils/formatters'

const FILTER_STORAGE_KEY = 'grade_list_filters'
const PAGE_SIZE_OPTIONS = [10, 25, 50]

const SORTABLE_COLUMNS = [
  { key: 'GradeCode', label: 'Grade Code' },
  { key: 'GradeName', label: 'Grade Name' },
  { key: 'IsActive', label: 'Is Active' },
  { key: 'IsLocked', label: 'Is Locked' },
]

function loadSavedFilters() {
  try {
    const raw = sessionStorage.getItem(FILTER_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return { search: '', sortKey: 'GradeCode', sortDir: 'asc', page: 1, pageSize: 10 }
}

/**
 * Grade List — CRUD reference module (mirrors CurrencyList / TypeList).
 *
 * List flow: useGrades → GET GettSTI_IMGradesAsync → search/sort/paginate
 * Delete flow: ConfirmModal → POST DeletetSTI_IMGradesAsync → refresh
 *
 * Menu integration: Grades menu murl maps to /setups/grades via MENU_URL_MAP
 */
export default function GradeList() {
  const { user } = useAuth()
  const { grades, loading, error, refresh } = useGrades()

  const [filters, setFilters] = useState(loadSavedFilters)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  useEffect(() => {
    sessionStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filters))
  }, [filters])

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    let rows = grades

    if (term) {
      rows = rows.filter((row) => {
        const haystack = [row.GradeCode, row.GradeName, row.IsActive, row.IsLocked]
          .map((v) => String(v ?? '').toLowerCase())
          .join(' ')
        return haystack.includes(term)
      })
    }

    const { sortKey, sortDir } = filters
    rows = [...rows].sort((a, b) => {
      let av = a[sortKey]
      let bv = b[sortKey]

      if (sortKey === 'GradeCode') {
        av = Number(av) || 0
        bv = Number(bv) || 0
      } else if (sortKey === 'IsActive' || sortKey === 'IsLocked') {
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
  }, [grades, filters])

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
      await gradeService.deleteGrade(deleteTarget.GradeCode, deleteTarget, user)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to delete grade'
      setDeleteError(typeof message === 'string' ? message : 'Failed to delete grade')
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
          <h1>Inventory Grade Setup</h1>
          <p>Manage inventory grades via tSTI_IMGrades API — reusable CRUD reference module</p>
        </div>
        <Link to={ROUTES.GRADE_CREATE}>
          <Button>Add Grade</Button>
        </Link>
      </header>

      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder="Search grades..."
          value={filters.search}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))
          }
          aria-label="Search grades"
        />
        <div className="grid-toolbar__actions">
          <Button type="button" variant="ghost" onClick={refresh} disabled={loading}>
            Refresh
          </Button>
        </div>
      </div>

      {deleteError && <div className="alert alert--error">{deleteError}</div>}

      {loading && <PageLoader message="Loading grades..." />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && grades.length === 0 && (
        <EmptyState message="No grades found. Add your first grade." />
      )}
      {!loading && !error && grades.length > 0 && filtered.length === 0 && (
        <EmptyState message="No grades match your search." />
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
                  <tr key={row.GradeCode}>
                    <td>{formatText(row.GradeCode)}</td>
                    <td>{formatText(row.GradeName)}</td>
                    <td>
                      <span
                        className={`badge ${row.IsActive ? 'badge--success' : 'badge--muted'}`}
                      >
                        {formatBoolean(row.IsActive)}
                      </span>
                    </td>
                    <td>
                      <span
                        className={`badge ${row.IsLocked ? 'badge--success' : 'badge--muted'}`}
                      >
                        {formatBoolean(row.IsLocked)}
                      </span>
                    </td>
                    <td className="data-table__actions">
                      <SetupRowActions
                        isLocked={row.IsLocked}
                        viewTo={gradeRoutes.view(row.GradeCode)}
                        editTo={gradeRoutes.edit(row.GradeCode)}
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
        title="Delete Grade"
        message="Are you sure you want to delete this grade?"
        confirmLabel={deleting ? 'Processing...' : 'Yes'}
        cancelLabel="No"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}
