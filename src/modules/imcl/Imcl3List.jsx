import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useImcl3List } from '../../hooks/useImcl3'
import { useImcl1List } from '../../hooks/useImcl1'
import { useImcl2List } from '../../hooks/useImcl2'
import { emptyImcl3, imcl3Service, normalizeImcl3 } from '../../services/imcl3Service'
import { imcl2Service } from '../../services/imcl2Service'
import { groupLookupService } from '../../services/groupLookupService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import ConfirmModal from '../../components/common/ConfirmModal'
import FormModal from '../../components/common/FormModal'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatBoolean, formatText } from '../../utils/formatters'
import { Imcl3FormFields, validateImcl3Form } from './Imcl3FormFields'
import { formatImcl1OptionLabel } from './imclAbbrUtils'

const FILTER_STORAGE_KEY = 'imcl3_list_filters'
const PAGE_SIZE_OPTIONS = [10, 25, 50]

const SORTABLE_COLUMNS = [
  { key: 'IMCL3Code', label: 'Code' },
  { key: 'IMCL2NameXX', label: 'Level 2' },
  { key: 'IMCL3Name', label: 'Name' },
  { key: 'GroupName', label: 'Group' },
  { key: 'IsActive', label: 'Active' },
]

function loadSavedFilters() {
  try {
    const raw = sessionStorage.getItem(FILTER_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return { search: '', sortKey: 'IMCL3Code', sortDir: 'asc', page: 1, pageSize: 10 }
}

const FORM_TITLES = {
  create: 'Add Item - Level 3',
  edit: 'Edit Item - Level 3',
  view: 'View Item - Level 3',
}

/**
 * IMCL3 List — cascading IMCL1 → IMCL2 popup form with Group lookup.
 * Query params from IMCL2 double-click: ?create=1&imcL1Code=X&imcL2Code=Y&lockParents=1
 */
export default function Imcl3List() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const { rows, loading, error, refresh } = useImcl3List()
  const { rows: imcl1Options } = useImcl1List()
  const { rows: imcl2Options, loading: loadingL2 } = useImcl2List()

  const [filters, setFilters] = useState(loadSavedFilters)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState('create')
  const [formData, setFormData] = useState(emptyImcl3())
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [lockParents, setLockParents] = useState(false)
  const [groupOptions, setGroupOptions] = useState([])
  const [groupsLoading, setGroupsLoading] = useState(true)

  useEffect(() => {
    sessionStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filters))
  }, [filters])

  useEffect(() => {
    if (!formOpen) return

    let cancelled = false
    const load = async () => {
      setGroupsLoading(true)
      try {
        const options = await groupLookupService.getGroupOptions()
        if (!cancelled) setGroupOptions(options)
      } catch {
        if (!cancelled) setGroupOptions([])
      } finally {
        if (!cancelled) setGroupsLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [formOpen])

  /** Popup navigation from IMCL2 grid double-click */
  useEffect(() => {
    const shouldCreate = searchParams.get('create') === '1'
    const imcl1Code = Number(searchParams.get('imcL1Code'))
    const imcl2Code = Number(searchParams.get('imcL2Code'))
    const lock = searchParams.get('lockParents') === '1'

    if (!shouldCreate || !imcl2Code || loadingL2) return

    const parentL2 = imcl2Options.find((o) => Number(o.IMCL2Code) === imcl2Code)
    if (!parentL2) return

    const parentL1 = imcl1Options.find((o) => Number(o.IMCL1Code) === (imcl1Code || parentL2.IMCL1Code))

    setFormMode('create')
    setLockParents(lock)
    setFormData({
      ...emptyImcl3(),
      IMCL1Code: parentL1?.IMCL1Code || parentL2.IMCL1Code || imcl1Code,
      IMCL1Name: parentL1?.IMCL1Name || '',
      IMCL1NameXX: parentL1 ? formatImcl1OptionLabel(parentL1) : '',
      IMCL2Code: parentL2.IMCL2Code,
      IMCL2Name: parentL2.IMCL2Name,
      IMCL2NameXX: parentL2.IMCL2Name,
    })
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
    setSearchParams({}, { replace: true })
  }, [searchParams, imcl1Options, imcl2Options, loadingL2, setSearchParams])

  const enrichedRows = useMemo(() => {
    return rows.map((row) => {
      const l2 = imcl2Options.find((o) => Number(o.IMCL2Code) === Number(row.IMCL2Code))
      return {
        ...row,
        IMCL2NameXX: row.IMCL2NameXX || l2?.IMCL2Name || row.IMCL2Name || '',
      }
    })
  }, [rows, imcl2Options])

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    let list = enrichedRows
    if (term) {
      list = list.filter((row) =>
        [row.IMCL3Code, row.IMCL2NameXX, row.IMCL3Name, row.GroupName]
          .map((v) => String(v ?? '').toLowerCase())
          .join(' ')
          .includes(term)
      )
    }
    const { sortKey, sortDir } = filters
    return [...list].sort((a, b) => {
      let av = a[sortKey]
      let bv = b[sortKey]
      if (sortKey === 'IMCL3Code') { av = Number(av) || 0; bv = Number(bv) || 0 }
      else if (sortKey === 'IsActive') { av = av ? 1 : 0; bv = bv ? 1 : 0 }
      else { av = String(av ?? '').toLowerCase(); bv = String(bv ?? '').toLowerCase() }
      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })
  }, [enrichedRows, filters])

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
    setFormData(emptyImcl3())
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
  }

  const openEdit = (row) => {
    if (row.IsLocked) return
    setFormMode('edit')
    setLockParents(true)
    setFormData(normalizeImcl3(row))
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
  }

  const openView = (row) => {
    setFormMode('view')
    setLockParents(true)
    setFormData(normalizeImcl3(row))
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
    const validationErrors = validateImcl3Form(formData)
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }
    setSubmitting(true)
    setSubmitError(null)
    try {
      await imcl3Service.save(formData, { isForSave: formMode === 'create', auditUser: user })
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
      await imcl3Service.delete(deleteTarget.IMCL3Code, deleteTarget, user)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to delete'
      setDeleteError(typeof message === 'string' ? message : 'Failed to delete')
    } finally {
      setDeleting(false)
    }
  }

  const handleRowDoubleClick = async (row) => {
    let parentL2 = imcl2Options.find((o) => Number(o.IMCL2Code) === Number(row.IMCL2Code))
    if (!parentL2 && row.IMCL2Code) {
      try {
        parentL2 = await imcl2Service.getByCode(row.IMCL2Code)
      } catch {
        parentL2 = null
      }
    }

    const imcl1Code = Number(parentL2?.IMCL1Code) || Number(row.IMCL1Code) || 0
    const params = new URLSearchParams({
      create: '1',
      imcL1Code: String(imcl1Code),
      imcL2Code: String(row.IMCL2Code),
      imcL3Code: String(row.IMCL3Code),
      lockParents: '1',
    })

    navigate(`${ROUTES.IMCL4}?${params.toString()}`, {
      state: {
        imcl4Create: {
          imcl1Code,
          imcl1Name: parentL2?.IMCL1Name || '',
          imcl2Code: row.IMCL2Code,
          imcl2Name: row.IMCL2Name || parentL2?.IMCL2Name || '',
          imcl3Code: row.IMCL3Code,
          imcl3Name: row.IMCL3Name,
          lockParents: true,
        },
      },
    })
  }

  const sortIndicator = (key) => (filters.sortKey !== key ? '' : filters.sortDir === 'asc' ? ' ▲' : ' ▼')
  const isReadOnly = formMode === 'view'

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Item - Level 3</h1>
          <p>Item Classification Level 3 (IMCL3). Double-click a row to add an Item (Level 4).</p>
        </div>
        <Button onClick={openCreate}>Add</Button>
      </header>

      <div className="grid-toolbar">
        <input type="search" className="grid-toolbar__search form-field__input" placeholder="Search..."
          value={filters.search} onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))} />
        <Button type="button" variant="ghost" onClick={refresh} disabled={loading}>Refresh</Button>
      </div>

      {deleteError && <div className="alert alert--error">{deleteError}</div>}
      {loading && <PageLoader message="Loading..." />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && rows.length === 0 && <EmptyState message="No records found." />}
      {!loading && !error && rows.length > 0 && filtered.length === 0 && <EmptyState message="No records match your search." />}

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
                    key={row.IMCL3Code}
                    className="data-table__row--clickable"
                    onDoubleClick={() => handleRowDoubleClick(row)}
                    title="Double-click to add Item (Level 4)"
                  >
                    <td>{formatText(row.IMCL3Code)}</td>
                    <td>{formatText(row.IMCL2NameXX)}</td>
                    <td>{formatText(row.IMCL3Name)}</td>
                    <td>{formatText(row.GroupName)}</td>
                    <td>
                      <span className={`badge ${row.IsActive ? 'badge--success' : 'badge--muted'}`}>
                        {formatBoolean(row.IsActive)}
                      </span>
                    </td>
                    <td className="data-table__actions">
                      <button type="button" className="btn btn--ghost btn--sm" onClick={() => openView(row)}>View</button>
                      {row.IsLocked ? (
                        <span className="btn btn--ghost btn--sm btn--disabled" title="Record is locked">Edit</span>
                      ) : (
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => openEdit(row)}>Edit</button>
                      )}
                      <button type="button" className="btn btn--danger btn--sm" disabled={row.IsLocked}
                        onClick={() => { setDeleteError(null); setDeleteTarget(row) }}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="grid-pagination">
            <span className="grid-pagination__info">
              Showing {(currentPage - 1) * filters.pageSize + 1}–{Math.min(currentPage * filters.pageSize, filtered.length)} of {filtered.length}
            </span>
            <div className="grid-pagination__controls">
              <select value={filters.pageSize} onChange={(e) => setFilters((prev) => ({ ...prev, pageSize: Number(e.target.value), page: 1 }))} className="form-field__input">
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

      <FormModal isOpen={formOpen} title={FORM_TITLES[formMode]} onClose={closeForm} size="lg">
        {submitError && <div className="alert alert--error">{submitError}</div>}
        <form id="imcl3-form" onSubmit={isReadOnly ? (e) => e.preventDefault() : handleSubmit}>
          <Imcl3FormFields
            formData={formData}
            errors={formErrors}
            onChange={handleFieldChange}
            readOnly={isReadOnly}
            isEdit={formMode === 'edit'}
            imcl1Options={imcl1Options}
            imcl2Options={imcl2Options}
            groupOptions={groupOptions}
            groupsLoading={groupsLoading}
            lockParents={lockParents}
          />
          <div className="modal__footer modal__footer--inline">
            <Button type="button" variant="ghost" onClick={closeForm}>{isReadOnly ? 'Close' : 'Cancel'}</Button>
            {!isReadOnly && (
              <Button type="submit" loading={submitting}>{formMode === 'edit' ? 'Save' : 'Add'}</Button>
            )}
          </div>
        </form>
      </FormModal>

      <ConfirmModal isOpen={Boolean(deleteTarget)} title="Delete Item - Level 3"
        message="Are you sure you want to delete this record?"
        confirmLabel={deleting ? 'Processing...' : 'Yes'} cancelLabel="No"
        onCancel={() => setDeleteTarget(null)} onConfirm={handleDeleteConfirm} />
    </div>
  )
}
