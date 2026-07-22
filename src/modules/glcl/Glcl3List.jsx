import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useGlcl3List } from '../../hooks/useGlcl3'
import { useGlcl1List } from '../../hooks/useGlcl1'
import { useGlcl2List } from '../../hooks/useGlcl2'
import { emptyGlcl3, glcl3Service } from '../../services/glcl3Service'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import ConfirmModal from '../../components/common/ConfirmModal'
import FormModal from '../../components/common/FormModal'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatBoolean, formatText } from '../../utils/formatters'
import CoaPrintToolbarButton from '../reports/components/CoaPrintToolbarButton'
import { GLCL3_PRINT_COLUMNS } from '../reports/config/coaPrintColumns'
import { Glcl3FormFields, validateGlcl3Form } from './Glcl3FormFields'
import { normalizeGlcl3 } from '../../models/Glcl3Model'

const FILTER_STORAGE_KEY = 'glcl3_list_filters'
const PAGE_SIZE_OPTIONS = [10, 25, 50]

const SORTABLE_COLUMNS = [
  { key: 'GLCL3Code', label: 'Code' },
  { key: 'GLCL2NameXX', label: 'Level 2' },
  { key: 'GLCL3Abbr', label: 'Abbreviation' },
  { key: 'GLCL3Name', label: 'Name' },
  { key: 'GLCL3Type', label: 'Type' },
  { key: 'IsActive', label: 'Active' },
]

function loadSavedFilters() {
  try {
    const raw = sessionStorage.getItem(FILTER_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return { search: '', sortKey: 'GLCL3Code', sortDir: 'asc', page: 1, pageSize: 10 }
}

export default function Glcl3List() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { rows, loading, error, refresh } = useGlcl3List()
  const { rows: glcl1Options, loading: loadingL1 } = useGlcl1List()
  const { rows: glcl2Options, loading: loadingL2 } = useGlcl2List()

  const [filters, setFilters] = useState(loadSavedFilters)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState('create')
  const [formData, setFormData] = useState(emptyGlcl3())
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [lockParents, setLockParents] = useState(false)

  useEffect(() => {
    sessionStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filters))
  }, [filters])

  useEffect(() => {
    const shouldCreate = searchParams.get('create') === '1'
    const glcl2Code = Number(searchParams.get('glcl2Code'))
    const lock = searchParams.get('lockParents') === '1'

    if (!shouldCreate || !glcl2Code || loadingL2) return

    const parentL2 = glcl2Options.find((o) => Number(o.GLCL2Code) === glcl2Code)
    if (!parentL2) return

    setFormMode('create')
    setLockParents(lock)
    setFormData({
      ...emptyGlcl3(),
      GLCL1Code: parentL2.GLCL1Code,
      GLCL1Type: parentL2.GLCL1Type,
      GLCL1NameXX: parentL2.GLCL1NameXX,
      GLCL2Code: parentL2.GLCL2Code,
      GLCL2Name: parentL2.GLCL2Name,
      GLCL2Abbr: parentL2.GLCL2Abbr,
      GLCL2NameXX: parentL2.GLCL2NameXX || `${parentL2.GLCL2Abbr} [${parentL2.GLCL2Name}]`,
    })
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
    setSearchParams({}, { replace: true })
  }, [searchParams, glcl2Options, loadingL2, setSearchParams])

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    let list = rows

    if (term) {
      list = list.filter((row) =>
        [row.GLCL3Code, row.GLCL2NameXX, row.GLCL3Abbr, row.GLCL3Name, row.GLCL3Type]
          .map((v) => String(v ?? '').toLowerCase())
          .join(' ')
          .includes(term)
      )
    }

    const { sortKey, sortDir } = filters
    list = [...list].sort((a, b) => {
      let av = a[sortKey]
      let bv = b[sortKey]
      if (sortKey === 'GLCL3Code' || sortKey === 'IsActive') {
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
    setFormData(emptyGlcl3())
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
  }

  const openEdit = (row) => {
    if (row.IsLocked) return
    const parentL2 = glcl2Options.find((o) => Number(o.GLCL2Code) === Number(row.GLCL2Code))
    setFormMode('edit')
    setLockParents(true)
    setFormData({
      ...normalizeGlcl3(row),
      GLCL1Code: parentL2?.GLCL1Code || row.GLCL1Code || 0,
      GLCL1Type: row.GLCL1Type || parentL2?.GLCL1Type || '',
      GLCL1NameXX: row.GLCL1NameXX || parentL2?.GLCL1NameXX || '',
    })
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
    const validationErrors = validateGlcl3Form(formData)
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors)
      setSubmitError('Validation Failed')
      return
    }

    setSubmitting(true)
    setSubmitError(null)
    try {
      if (formMode === 'edit') {
        await glcl3Service.update(formData, user)
      } else {
        await glcl3Service.create(formData, user)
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
      await glcl3Service.deleteGlcl3(deleteTarget.GLCL3Code, deleteTarget, user)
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
    navigate(`${ROUTES.GLCL4}?create=1&glcl3Code=${row.GLCL3Code}&lockParents=1`)
  }

  const sortIndicator = (key) => {
    if (filters.sortKey !== key) return ''
    return filters.sortDir === 'asc' ? ' ▲' : ' ▼'
  }

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Chart Of Account — Level 3</h1>
          <p>Manage GL Level 3 accounts (tSTG_GLCL3). Double-click a row to add Level 4.</p>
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
          title="Chart Of Account — Level 3"
          columns={GLCL3_PRINT_COLUMNS}
          rows={filtered}
          disabled={loading}
        />
      </div>

      {deleteError && <div className="alert alert--error">{deleteError}</div>}

      {loading && <PageLoader message="Loading accounts..." />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && rows.length === 0 && (
        <EmptyState message="No Level 3 accounts found." />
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
                    key={row.GLCL3Code}
                    className="data-table__row--clickable"
                    onDoubleClick={() => handleRowDoubleClick(row)}
                    title="Double-click to add Level 4 account"
                  >
                    <td>{formatText(row.GLCL3Code)}</td>
                    <td>{formatText(row.GLCL2NameXX)}</td>
                    <td>{formatText(row.GLCL3Abbr)}</td>
                    <td>{formatText(row.GLCL3Name)}</td>
                    <td>{formatText(row.GLCL3Type)}</td>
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
        title={formMode === 'edit' ? 'Edit Level 3 Account' : 'Add Level 3 Account'}
        onClose={closeForm}
        size="lg"
      >
        {submitError && <div className="alert alert--error">{submitError}</div>}
        <form id="glcl3-form" onSubmit={handleSubmit}>
          <Glcl3FormFields
            formData={formData}
            errors={formErrors}
            onChange={handleFieldChange}
            isEdit={formMode === 'edit'}
            glcl1Options={glcl1Options}
            glcl2Options={glcl2Options}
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
        title="Delete Level 3 Account"
        message="Are you sure you want to delete this account?"
        confirmLabel={deleting ? 'Processing...' : 'Delete'}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
