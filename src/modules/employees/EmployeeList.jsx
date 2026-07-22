import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useEmployees } from '../../hooks/useEmployees'
import { useDepartments } from '../../hooks/useDepartments'
import { employeeService } from '../../services/employeeService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES, employeeRoutes } from '../../constants/routes'
import ConfirmModal from '../../components/common/ConfirmModal'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import SetupRowActions from '../../components/common/SetupRowActions'
import { formatBoolean, formatDate, formatNumber, formatText } from '../../utils/formatters'

const FILTER_STORAGE_KEY = 'employee_list_filters'
const PAGE_SIZE_OPTIONS = [10, 25, 50]

const SORTABLE_COLUMNS = [
  { key: 'EmpCode', label: 'Employee Code' },
  { key: 'EmpNo', label: 'Employee No' },
  { key: 'EmpName', label: 'Employee Name' },
  { key: 'DeptName', label: 'Department' },
  { key: 'Designation', label: 'Designation' },
  { key: 'MobileNo', label: 'Mobile' },
  { key: 'Email', label: 'Email' },
  { key: 'Salary', label: 'Salary' },
  { key: 'JoiningDate', label: 'Joining Date' },
  { key: 'IsActive', label: 'Is Active' },
]

function loadSavedFilters() {
  try {
    const raw = sessionStorage.getItem(FILTER_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return { search: '', sortKey: 'EmpCode', sortDir: 'asc', page: 1, pageSize: 10 }
}

/**
 * Employee List — CRUD grid (mirrors DepartmentList / CurrencyList).
 *
 * List flow: useEmployees → GET GettST_EmpAsync → search/sort/paginate
 * Delete flow: ConfirmModal (Yes/No) → POST DeletetST_EmpAsync → refresh
 *
 * Menu integration: Employee menu murl maps to /setups/employees via MENU_URL_MAP
 */
export default function EmployeeList() {
  const { user } = useAuth()
  const { employees, loading, error, refresh } = useEmployees()
  const { departments } = useDepartments()

  const [filters, setFilters] = useState(loadSavedFilters)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  const deptNameByCode = useMemo(() => {
    const map = new Map()
    departments.forEach((d) => map.set(Number(d.DeptCode), d.DeptName))
    return map
  }, [departments])

  const rowsWithDept = useMemo(
    () =>
      employees.map((row) => ({
        ...row,
        DeptName:
          row.DeptName ||
          deptNameByCode.get(Number(row.DeptCode)) ||
          '',
      })),
    [employees, deptNameByCode]
  )

  useEffect(() => {
    sessionStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filters))
  }, [filters])

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    let list = rowsWithDept

    if (term) {
      list = list.filter((row) => {
        const haystack = [
          row.EmpCode,
          row.EmpNo,
          row.EmpName,
          row.DeptName,
          row.Designation,
          row.MobileNo,
          row.Email,
          row.Salary,
          row.JoiningDate,
        ]
          .map((v) => String(v ?? '').toLowerCase())
          .join(' ')
        return haystack.includes(term)
      })
    }

    const { sortKey, sortDir } = filters
    list = [...list].sort((a, b) => {
      let av = a[sortKey]
      let bv = b[sortKey]

      if (sortKey === 'EmpCode' || sortKey === 'Salary') {
        av = Number(av) || 0
        bv = Number(bv) || 0
      } else if (sortKey === 'IsActive') {
        av = av ? 1 : 0
        bv = bv ? 1 : 0
      } else if (sortKey === 'JoiningDate') {
        av = String(av ?? '').slice(0, 10)
        bv = String(bv ?? '').slice(0, 10)
      } else {
        av = String(av ?? '').toLowerCase()
        bv = String(bv ?? '').toLowerCase()
      }

      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })

    return list
  }, [rowsWithDept, filters])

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
      await employeeService.deleteEmployee(deleteTarget.EmpCode, deleteTarget, user)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to delete employee'
      setDeleteError(typeof message === 'string' ? message : 'Failed to delete employee')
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
          <h1>Employee Setup</h1>
          <p>Manage employees via tST_Emps API — master-data CRUD reference module</p>
        </div>
        <Link to={ROUTES.EMPLOYEE_CREATE}>
          <Button>Add Employee</Button>
        </Link>
      </header>

      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder="Search employees..."
          value={filters.search}
          onChange={(e) =>
            setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))
          }
          aria-label="Search employees"
        />
        <div className="grid-toolbar__actions">
          <Button type="button" variant="ghost" onClick={refresh} disabled={loading}>
            Refresh
          </Button>
        </div>
      </div>

      {deleteError && <div className="alert alert--error">{deleteError}</div>}

      {loading && <PageLoader message="Loading employees..." />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && employees.length === 0 && (
        <EmptyState message="No employees found. Add your first employee." />
      )}
      {!loading && !error && employees.length > 0 && filtered.length === 0 && (
        <EmptyState message="No employees match your search." />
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
                  <tr key={row.EmpCode}>
                    <td>{formatText(row.EmpCode)}</td>
                    <td>{formatText(row.EmpNo)}</td>
                    <td>{formatText(row.EmpName)}</td>
                    <td>{formatText(row.DeptName)}</td>
                    <td>{formatText(row.Designation)}</td>
                    <td>{formatText(row.MobileNo)}</td>
                    <td>{formatText(row.Email)}</td>
                    <td>{formatNumber(row.Salary)}</td>
                    <td>{formatDate(row.JoiningDate)}</td>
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
                        viewTo={employeeRoutes.view(row.EmpCode)}
                        editTo={employeeRoutes.edit(row.EmpCode)}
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
        title="Delete Employee"
        message="Are you sure you want to delete this employee?"
        confirmLabel={deleting ? 'Processing...' : 'Yes'}
        cancelLabel="No"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
