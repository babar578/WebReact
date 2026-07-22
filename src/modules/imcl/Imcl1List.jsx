import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useImcl1List } from '../../hooks/useImcl1'
import { emptyImcl1, imcl1Service, normalizeImcl1 } from '../../services/imcl1Service'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import ConfirmModal from '../../components/common/ConfirmModal'
import FormModal from '../../components/common/FormModal'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatBoolean, formatText } from '../../utils/formatters'
import { Imcl1FormFields, validateImcl1Form } from './Imcl1FormFields'

const FILTER_STORAGE_KEY = 'imcl1_list_filters'
const PAGE_SIZE_OPTIONS = [10, 25, 50]

const SORTABLE_COLUMNS = [
  { key: 'IMCL1Code', label: 'Code' },
  { key: 'IMCL1Name', label: 'Name' },
  { key: 'IsActive', label: 'Active' },
]

function loadSavedFilters() {
  try {
    const raw = sessionStorage.getItem(FILTER_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return { search: '', sortKey: 'IMCL1Code', sortDir: 'asc', page: 1, pageSize: 10 }
}

const FORM_TITLES = {
  create: 'Add Item - Level 1',
  edit: 'Edit Item - Level 1',
  view: 'View Item - Level 1',
}

/**
 * IMCL1 List — popup CRUD via FormModal (mirrors Glcl1List architecture).
 * Double-click row → navigate to IMCL2 create with parent locked.
 * Locked records: Edit/Delete disabled in grid and blocked on edit open.
 */
export default function Imcl1List() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { rows, loading, error, refresh } = useImcl1List()

  const [filters, setFilters] = useState(loadSavedFilters)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState('create')
  const [formData, setFormData] = useState(emptyImcl1())
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  useEffect(() => {
    sessionStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filters))
  }, [filters])

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    let list = rows
    if (term) {
      list = list.filter((row) =>
        [row.IMCL1Code, row.IMCL1Name]
          .map((v) => String(v ?? '').toLowerCase())
          .join(' ')
          .includes(term)
      )
    }
    const { sortKey, sortDir } = filters
    return [...list].sort((a, b) => {
      let av = a[sortKey]
      let bv = b[sortKey]
      if (sortKey === 'IMCL1Code') {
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
  }, [rows, filters])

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

  const openCreate = () => {
    setFormMode('create')
    setFormData(emptyImcl1())
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
  }

  const openEdit = (row) => {
    if (row.IsLocked) return
    setFormMode('edit')
    setFormData(normalizeImcl1(row))
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
  }

  const openView = (row) => {
    setFormMode('view')
    setFormData(normalizeImcl1(row))
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setSubmitError(null)
  }

  const handleFieldChange = (name, value) => {
    if (typeof name === 'object' && name !== null) {
      setFormData((prev) => ({ ...prev, ...name }))
      setFormErrors((prev) => {
        const next = { ...prev }
        Object.keys(name).forEach((k) => { next[k] = undefined })
        return next
      })
      return
    }
    setFormData((prev) => ({ ...prev, [name]: value }))
    setFormErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateImcl1Form(formData)
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }
    setSubmitting(true)
    setSubmitError(null)
    try {
      await imcl1Service.save(formData, { isForSave: formMode === 'create', auditUser: user })
      closeForm()
      refresh()
    } catch (err) {
      const data = err.response?.data
      setSubmitError(Array.isArray(data) ? data.join(', ') : data || err.message || 'Failed to save')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await imcl1Service.delete(deleteTarget.IMCL1Code, deleteTarget, user)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to delete'
      setDeleteError(typeof message === 'string' ? message : 'Failed to delete')
    } finally {
      setDeleting(false)
    }
  }

  /** Popup navigation: double-click opens IMCL2 form with IMCL1 pre-selected and locked */
  const handleRowDoubleClick = (row) => {
    navigate(`${ROUTES.IMCL2}?create=1&imcL1Code=${row.IMCL1Code}&lockParents=1`)
  }

  const sortIndicator = (key) => (filters.sortKey !== key ? '' : filters.sortDir === 'asc' ? ' ▲' : ' ▼')
  const isReadOnly = formMode === 'view'

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Item - Level 1</h1>
          <p>Item Classification Level 1 (IMCL1). Double-click a row to add Level 2.</p>
        </div>
        <Button onClick={openCreate}>Add</Button>
      </header>

      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder="Search..."
          value={filters.search}
          onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))}
        />
        <Button type="button" variant="ghost" onClick={refresh} disabled={loading}>Refresh</Button>
      </div>

      {deleteError && <div className="alert alert--error">{deleteError}</div>}
      {loading && <PageLoader message="Loading..." />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && rows.length === 0 && <EmptyState message="No records found." />}
      {!loading && !error && rows.length > 0 && filtered.length === 0 && (
        <EmptyState message="No records match your search." />
      )}

      {!loading && !error && pageRows.length > 0 && (
        <>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  {SORTABLE_COLUMNS.map(({ key, label }) => (
                    <th key={key}>
                      <button type="button" className="data-table__sort-btn" onClick={() => handleSort(key)}>
                        {label}{sortIndicator(key)}
                      </button>
                    </th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((row) => (
                  <tr
                    key={row.IMCL1Code}
                    className="data-table__row--clickable"
                    onDoubleClick={() => handleRowDoubleClick(row)}
                    title="Double-click to add Level 2"
                  >
                    <td>{formatText(row.IMCL1Code)}</td>
                    <td>{formatText(row.IMCL1Name)}</td>
                    <td>
                      <span className={`badge ${row.IsActive ? 'badge--success' : 'badge--muted'}`}>
                        {formatBoolean(row.IsActive)}
                      </span>
                    </td>
                    <td className="data-table__actions">
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => openView(row)}>
                        View
                      </button>
                      {row.IsLocked ? (
                        <span className="btn btn--ghost btn--sm btn--disabled" title="Record is locked">Edit</span>
                      ) : (
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => openEdit(row)}>
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        disabled={row.IsLocked}
                        onClick={() => { setDeleteError(null); setDeleteTarget(row) }}
                      >
                        Delete
                      </button>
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
              <select
                value={filters.pageSize}
                onChange={(e) => setFilters((prev) => ({ ...prev, pageSize: Number(e.target.value), page: 1 }))}
                className="form-field__input"
              >
                {PAGE_SIZE_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}
              </select>
              <button type="button" className="btn btn--ghost btn--sm" disabled={currentPage <= 1}
                onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}>Previous</button>
              <span>Page {currentPage} of {totalPages}</span>
              <button type="button" className="btn btn--ghost btn--sm" disabled={currentPage >= totalPages}
                onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}>Next</button>
            </div>
          </div>
        </>
      )}

      <FormModal isOpen={formOpen} title={FORM_TITLES[formMode]} onClose={closeForm} size="md">
        {submitError && <div className="alert alert--error">{submitError}</div>}
        <form id="imcl1-form" onSubmit={isReadOnly ? (e) => e.preventDefault() : handleSubmit}>
          <Imcl1FormFields
            formData={formData}
            errors={formErrors}
            onChange={handleFieldChange}
            readOnly={isReadOnly}
            isEdit={formMode === 'edit'}
          />
          <div className="modal__footer modal__footer--inline">
            <Button type="button" variant="ghost" onClick={closeForm}>
              {isReadOnly ? 'Close' : 'Cancel'}
            </Button>
            {!isReadOnly && (
              <Button type="submit" loading={submitting}>
                {formMode === 'edit' ? 'Save' : 'Add'}
              </Button>
            )}
          </div>
        </form>
      </FormModal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Item - Level 1"
        message="Are you sure you want to delete this record?"
        confirmLabel={deleting ? 'Processing...' : 'Yes'}
        cancelLabel="No"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
      />
    </div>
  )
}
