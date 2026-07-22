import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useGlcl2List } from '../../hooks/useGlcl2'
import { useGlcl1List } from '../../hooks/useGlcl1'
import { emptyGlcl2, glcl2Service } from '../../services/glcl2Service'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import ConfirmModal from '../../components/common/ConfirmModal'
import FormModal from '../../components/common/FormModal'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatBoolean, formatText } from '../../utils/formatters'
import CoaPrintToolbarButton from '../reports/components/CoaPrintToolbarButton'
import { GLCL2_PRINT_COLUMNS } from '../reports/config/coaPrintColumns'
import { Glcl2FormFields, validateGlcl2Form } from './Glcl2FormFields'
import { normalizeGlcl2 } from '../../models/Glcl2Model'

const FILTER_STORAGE_KEY = 'glcl2_list_filters'
const PAGE_SIZE_OPTIONS = [10, 25, 50]

const SORTABLE_COLUMNS = [
  { key: 'GLCL2Code', label: 'Code' },
  { key: 'GLCL1NameXX', label: 'Level 1' },
  { key: 'GLCL2Abbr', label: 'Abbreviation' },
  { key: 'GLCL2Name', label: 'Name' },
  { key: 'IsActive', label: 'Active' },
]

function loadSavedFilters() {
  try {
    const raw = sessionStorage.getItem(FILTER_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return { search: '', sortKey: 'GLCL2Code', sortDir: 'asc', page: 1, pageSize: 10 }
}

export default function Glcl2List() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { rows, loading, error, refresh } = useGlcl2List()
  const { rows: glcl1Options, loading: loadingParents } = useGlcl1List()

  const [filters, setFilters] = useState(loadSavedFilters)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState('create')
  const [formData, setFormData] = useState(emptyGlcl2())
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [lockParents, setLockParents] = useState(false)

  useEffect(() => {
    sessionStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filters))
  }, [filters])

  useEffect(() => {
    const shouldCreate = searchParams.get('create') === '1'
    const glcl1Code = Number(searchParams.get('glcl1Code'))
    const lock = searchParams.get('lockParents') === '1'

    if (!shouldCreate || !glcl1Code || loadingParents) return

    const parent = glcl1Options.find((o) => Number(o.GLCL1Code) === glcl1Code)
    if (!parent) return

    setFormMode('create')
    setLockParents(lock)
    setFormData({
      ...emptyGlcl2(),
      GLCL1Code: parent.GLCL1Code,
      GLCL1Name: parent.GLCL1Name,
      GLCL1Type: parent.GLCL1Type,
      GLCL1Abbr: parent.GLCL1Abbr,
      GLCL1NameXX: `${parent.GLCL1Abbr} [${parent.GLCL1Name}]`,
    })
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
    setSearchParams({}, { replace: true })
  }, [searchParams, glcl1Options, loadingParents, setSearchParams])

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    let list = rows

    if (term) {
      list = list.filter((row) =>
        [row.GLCL2Code, row.GLCL1NameXX, row.GLCL2Abbr, row.GLCL2Name]
          .map((v) => String(v ?? '').toLowerCase())
          .join(' ')
          .includes(term)
      )
    }

    const { sortKey, sortDir } = filters
    list = [...list].sort((a, b) => {
      let av = a[sortKey]
      let bv = b[sortKey]
      if (sortKey === 'GLCL2Code' || sortKey === 'IsActive') {
        av = sortKey === 'IsActive' ? (av ? 1 : 0) : Number(av) || 0
        bv = sortKey === 'IsActive' ? (bv ? 1 : 0) : Number(bv) || 0
      } else {
        av = String(av ?? '').toLowerCase()
        bv = String(bv ?? '').toLowerCase()
      }
      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })

    return list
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
    setLockParents(false)
    setFormData(emptyGlcl2())
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
  }

  const openEdit = (row) => {
    if (row.IsLocked) return
    setFormMode('edit')
    setLockParents(true)
    setFormData(normalizeGlcl2(row))
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setLockParents(false)
    setSubmitError(null)
  }

  const handleFieldChange = (name, value) => {
    if (typeof name === 'object' && name !== null) {
      setFormData((prev) => ({ ...prev, ...name }))
      setFormErrors((prev) => {
        const next = { ...prev }
        Object.keys(name).forEach((key) => {
          next[key] = undefined
        })
        return next
      })
      return
    }
    setFormData((prev) => ({ ...prev, [name]: value }))
    setFormErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateGlcl2Form(formData)
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors)
      setSubmitError('Validation Failed')
      return
    }

    setSubmitting(true)
    setSubmitError(null)
    try {
      if (formMode === 'edit') {
        await glcl2Service.update(formData, user)
      } else {
        await glcl2Service.create(formData, user)
      }
      closeForm()
      refresh()
    } catch (err) {
      const data = err.response?.data
      setSubmitError(Array.isArray(data) ? data.join(', ') : data || err.message || 'Save Failed')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    setDeleteError(null)
    try {
      await glcl2Service.deleteGlcl2(deleteTarget.GLCL2Code, deleteTarget, user)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      const message = err.response?.data || err.message || 'Delete Failed'
      setDeleteError(typeof message === 'string' ? message : 'Delete Failed')
    } finally {
      setDeleting(false)
    }
  }

  const handleRowDoubleClick = (row) => {
    navigate(`${ROUTES.GLCL3}?create=1&glcl2Code=${row.GLCL2Code}&lockParents=1`)
  }

  const sortIndicator = (key) => {
    if (filters.sortKey !== key) return ''
    return filters.sortDir === 'asc' ? ' ▲' : ' ▼'
  }

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Chart Of Account — Level 2</h1>
          <p>Manage GL Level 2 accounts (tSTG_GLCL2). Double-click a row to add Level 3.</p>
        </div>
        <Button onClick={openCreate}>Add Account</Button>
      </header>

      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder="Search accounts..."
          value={filters.search}
          onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))}
        />
        <Button type="button" variant="ghost" onClick={refresh} disabled={loading}>
          Refresh
        </Button>
        <CoaPrintToolbarButton
          title="Chart Of Account — Level 2"
          columns={GLCL2_PRINT_COLUMNS}
          rows={filtered}
          disabled={loading}
        />
      </div>

      {deleteError && <div className="alert alert--error">{deleteError}</div>}

      {loading && <PageLoader message="Loading accounts..." />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && rows.length === 0 && (
        <EmptyState message="No Level 2 accounts found." />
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
                    key={row.GLCL2Code}
                    className="data-table__row--clickable"
                    onDoubleClick={() => handleRowDoubleClick(row)}
                    title="Double-click to add Level 3 account"
                  >
                    <td>{formatText(row.GLCL2Code)}</td>
                    <td>{formatText(row.GLCL1NameXX)}</td>
                    <td>{formatText(row.GLCL2Abbr)}</td>
                    <td>{formatText(row.GLCL2Name)}</td>
                    <td>
                      <span className={`badge ${row.IsActive ? 'badge--success' : 'badge--muted'}`}>
                        {formatBoolean(row.IsActive)}
                      </span>
                    </td>
                    <td className="data-table__actions">
                      {row.IsLocked ? (
                        <span className="btn btn--ghost btn--sm btn--disabled">Edit</span>
                      ) : (
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => openEdit(row)}>
                          Edit
                        </button>
                      )}
                      <button
                        type="button"
                        className="btn btn--danger btn--sm"
                        disabled={row.IsLocked}
                        onClick={() => {
                          setDeleteError(null)
                          setDeleteTarget(row)
                        }}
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
              <label className="grid-pagination__size">
                Rows
                <select
                  value={filters.pageSize}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, pageSize: Number(e.target.value), page: 1 }))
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

      <FormModal
        isOpen={formOpen}
        title={formMode === 'edit' ? 'Edit Level 2 Account' : 'Add Level 2 Account'}
        onClose={closeForm}
        size="lg"
      >
        {submitError && <div className="alert alert--error">{submitError}</div>}
        <form id="glcl2-form" onSubmit={handleSubmit}>
          <Glcl2FormFields
            formData={formData}
            errors={formErrors}
            onChange={handleFieldChange}
            isEdit={formMode === 'edit'}
            glcl1Options={glcl1Options}
            lockParents={lockParents}
          />
          <div className="modal__footer modal__footer--inline">
            <Button type="button" variant="ghost" onClick={closeForm}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              {formMode === 'edit' ? 'Save' : 'Add'}
            </Button>
          </div>
        </form>
      </FormModal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Delete Level 2 Account"
        message="Are you sure you want to delete this account?"
        confirmLabel={deleting ? 'Processing...' : 'Delete'}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
