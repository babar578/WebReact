import { useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useGlcl4List } from '../../hooks/useGlcl4'
import { useGlcl1List } from '../../hooks/useGlcl1'
import { useGlcl2List } from '../../hooks/useGlcl2'
import { useGlcl3List } from '../../hooks/useGlcl3'
import { emptyGlcl4, glcl4Service } from '../../services/glcl4Service'
import { useAuth } from '../../context/AuthContext'
import ConfirmModal from '../../components/common/ConfirmModal'
import FormModal from '../../components/common/FormModal'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatBoolean, formatText } from '../../utils/formatters'
import CoaPrintToolbarButton from '../reports/components/CoaPrintToolbarButton'
import { GLCL4_PRINT_COLUMNS } from '../reports/config/coaPrintColumns'
import { Glcl4FormFields, validateGlcl4Form } from './Glcl4FormFields'
import { normalizeGlcl4 } from '../../models/Glcl4Model'
import {
  buildGlcl4Abbr,
  extractAbbrSuffix,
  padFourDigits,
  suggestNextGlcl4Suffix,
} from './glclAbbrUtils'
import { glclMaService } from '../../services/glclMaService'

const FILTER_STORAGE_KEY = 'glcl4_list_filters'
const PAGE_SIZE_OPTIONS = [10, 25, 50]

const SORTABLE_COLUMNS = [
  { key: 'GLCL4Code', label: 'Code' },
  { key: 'GLCL3NameXX', label: 'Level 3' },
  { key: 'GLCL4Abbr', label: 'Abbreviation' },
  { key: 'GLCL4Name', label: 'Name' },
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
  return { search: '', sortKey: 'GLCL4Code', sortDir: 'asc', page: 1, pageSize: 10 }
}

export default function Glcl4List() {
  const { user } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const { rows, loading, error, refresh } = useGlcl4List()
  const { rows: glcl1Options, loading: loadingL1 } = useGlcl1List()
  const { rows: glcl2Options, loading: loadingL2 } = useGlcl2List()
  const { rows: glcl3Options, loading: loadingL3 } = useGlcl3List()

  const [filters, setFilters] = useState(loadSavedFilters)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState('create')
  const [formData, setFormData] = useState(emptyGlcl4())
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [lockParents, setLockParents] = useState(false)

  useEffect(() => {
    sessionStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filters))
  }, [filters])

  useEffect(() => {
    const shouldCreate = searchParams.get('create') === '1'
    const glcl3Code = Number(searchParams.get('glcl3Code'))
    const lock = searchParams.get('lockParents') === '1'

    if (!shouldCreate || !glcl3Code || loadingL3) return

    const parentL3 = glcl3Options.find((o) => Number(o.GLCL3Code) === glcl3Code)
    if (!parentL3) return

    const parentL2 = glcl2Options.find((o) => Number(o.GLCL2Code) === Number(parentL3.GLCL2Code))

    const siblings = rows.filter((r) => Number(r.GLCL3Code) === Number(parentL3.GLCL3Code))
    let suffix = ''
    glclMaService
      .getNextGlcl4Local({
        pGLCL3Code: parentL3.GLCL3Code,
        pGLCL4Abbr: parentL3.GLCL3Abbr,
      })
      .then((ma) => {
        suffix = ma || suggestNextGlcl4Suffix(siblings, parentL3.GLCL3Abbr, parentL3.GLCL3Code)
        setFormMode('create')
        setLockParents(lock)
        setFormData({
          ...emptyGlcl4(),
          GLCL1Code: parentL3.GLCL1Code || parentL2?.GLCL1Code || 0,
          GLCL1Type: parentL3.GLCL1Type || parentL2?.GLCL1Type || '',
          GLCL1NameXX: parentL3.GLCL1NameXX || parentL2?.GLCL1NameXX || '',
          GLCL2Code: parentL3.GLCL2Code,
          GLCL2NameXX: parentL3.GLCL2NameXX,
          GLCL3Code: parentL3.GLCL3Code,
          GLCL3Name: parentL3.GLCL3Name,
          GLCL3Type: parentL3.GLCL3Type,
          GLCL3Abbr: parentL3.GLCL3Abbr,
          GLCL4Type: parentL3.GLCL3Type,
          GLCL3NameXX: parentL3.GLCL3NameXX || `${parentL3.GLCL3Abbr} [${parentL3.GLCL3Name}]`,
          AbbrSuffix: suffix,
          GLCL4Abbr: buildGlcl4Abbr(parentL3.GLCL3Abbr, suffix),
        })
        setFormErrors({})
        setSubmitError(null)
        setFormOpen(true)
        setSearchParams({}, { replace: true })
      })
  }, [searchParams, glcl3Options, glcl2Options, loadingL3, rows, setSearchParams])

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    let list = rows

    if (term) {
      list = list.filter((row) =>
        [row.GLCL4Code, row.GLCL3NameXX, row.GLCL4Abbr, row.GLCL4Name, row.GLCL3Type]
          .map((v) => String(v ?? '').toLowerCase())
          .join(' ')
          .includes(term)
      )
    }

    const { sortKey, sortDir } = filters
    list = [...list].sort((a, b) => {
      let av = a[sortKey]
      let bv = b[sortKey]
      if (sortKey === 'GLCL4Code' || sortKey === 'IsActive') {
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
    setFormData(emptyGlcl4())
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
  }

  const openEdit = (row) => {
    if (row.IsLocked) return
    const parentL3 = glcl3Options.find((o) => Number(o.GLCL3Code) === Number(row.GLCL3Code))
    const parentL2 = glcl2Options.find((o) => Number(o.GLCL2Code) === Number(parentL3?.GLCL2Code || row.GLCL2Code))
    const parentAbbr = parentL3?.GLCL3Abbr || row.GLCL3Abbr || ''
    const local = padFourDigits(extractAbbrSuffix(row.GLCL4Abbr, parentAbbr))
    setFormMode('edit')
    setLockParents(true)
    setFormData({
      ...normalizeGlcl4(row),
      GLCL1Code: row.GLCL1Code || parentL2?.GLCL1Code || 0,
      GLCL2Code: row.GLCL2Code || parentL3?.GLCL2Code || 0,
      GLCL3Abbr: parentAbbr,
      GLCL4Type: row.GLCL4Type || row.GLCL3Type || parentL3?.GLCL3Type || '',
      AbbrSuffix: local,
      GLCL4Abbr: buildGlcl4Abbr(parentAbbr, local) || row.GLCL4Abbr,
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
    const parentL3 = glcl3Options.find((o) => Number(o.GLCL3Code) === Number(formData.GLCL3Code))
    const parentAbbr = parentL3?.GLCL3Abbr || formData.GLCL3Abbr || ''
    const composed = {
      ...formData,
      GLCL3Abbr: parentAbbr,
      GLCL4Abbr: buildGlcl4Abbr(
        parentAbbr,
        formData.AbbrSuffix || extractAbbrSuffix(formData.GLCL4Abbr, parentAbbr)
      ),
      GLCL4Type: formData.GLCL4Type || formData.GLCL3Type || parentL3?.GLCL3Type || '',
    }
    const validationErrors = validateGlcl4Form(composed)
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors)
      setSubmitError('Validation Failed')
      return
    }

    setSubmitting(true)
    setSubmitError(null)
    try {
      if (formMode === 'edit') {
        await glcl4Service.update(composed, user)
      } else {
        await glcl4Service.create(composed, user)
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
      await glcl4Service.deleteGlcl4(deleteTarget.GLCL4Code, deleteTarget, user)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      const message = err.response?.data || err.message || 'Delete Failed'
      setDeleteError(typeof message === 'string' ? message : 'Delete Failed')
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
          <h1>Chart Of Account — Level 4</h1>
          <p>Manage GL Level 4 accounts (tSTG_GLCL4)</p>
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
          title="Chart Of Account — Level 4"
          columns={GLCL4_PRINT_COLUMNS}
          rows={filtered}
          disabled={loading}
        />
      </div>

      {deleteError && <div className="alert alert--error">{deleteError}</div>}

      {loading && <PageLoader message="Loading accounts..." />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && rows.length === 0 && (
        <EmptyState message="No Level 4 accounts found." />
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
                  <tr key={row.GLCL4Code}>
                    <td>{formatText(row.GLCL4Code)}</td>
                    <td>{formatText(row.GLCL3NameXX)}</td>
                    <td>{formatText(row.GLCL4Abbr)}</td>
                    <td>{formatText(row.GLCL4Name)}</td>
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
        title={formMode === 'edit' ? 'Edit Level 4 Account' : 'Add Level 4 Account'}
        onClose={closeForm}
        size="xl"
      >
        {submitError && <div className="alert alert--error">{submitError}</div>}
        <form id="glcl4-form" onSubmit={handleSubmit}>
          <Glcl4FormFields
            formData={formData}
            errors={formErrors}
            onChange={handleFieldChange}
            isEdit={formMode === 'edit'}
            glcl1Options={glcl1Options}
            glcl2Options={glcl2Options}
            glcl3Options={glcl3Options}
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
        title="Delete Level 4 Account"
        message="Are you sure you want to delete this account?"
        confirmLabel={deleting ? 'Processing...' : 'Delete'}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
