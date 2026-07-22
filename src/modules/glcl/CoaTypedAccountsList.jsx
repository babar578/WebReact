import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useGlcl3List } from '../../hooks/useGlcl3'
import { useGlcl4List } from '../../hooks/useGlcl4'
import {
  coaItemRateRoute,
  coaTypedRoutes,
  getCoaAccountTypeConfig,
  isPartyType,
} from '../../constants/coaAccountTypes'
import { emptyGlcl4, glcl4Service } from '../../services/glcl4Service'
import { glclMaService } from '../../services/glclMaService'
import { glAccountLookupService } from '../../services/glAccountLookupService'
import FormModal from '../../components/common/FormModal'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatBoolean, formatText } from '../../utils/formatters'
import { exportToCsv, exportToExcel } from '../../utils/gridExport'
import { normalizeGlcl4 } from '../../models/Glcl4Model'
import { Glcl4FormFields, validateGlcl4Form } from './Glcl4FormFields'
import {
  buildGlcl4Abbr,
  extractAbbrSuffix,
  padFourDigits,
  suggestNextGlcl4Suffix,
} from './glclAbbrUtils'

const PAGE_SIZE_OPTIONS = [20, 50, 100]

const SORTABLE_COLUMNS = [
  { key: 'GLCL4Code', label: 'Code' },
  { key: 'GLCL4Abbr', label: 'Abbr' },
  { key: 'GLCL4Name', label: 'Name' },
  { key: 'CPerson', label: 'Contact' },
  { key: 'Mobile', label: 'Mobile' },
  { key: 'IsActive', label: 'Active' },
  { key: 'IsLocked', label: 'Locked' },
]

const EXPORT_COLUMNS = [
  { key: 'GLCL4Code', label: 'Code' },
  { key: 'GLCL4Abbr', label: 'Abbr' },
  { key: 'GLCL4Name', label: 'Name' },
  { key: 'CPerson', label: 'Contact' },
  { key: 'Mobile', label: 'Mobile' },
  { key: 'Email', label: 'Email' },
  { key: 'IsActive', label: 'Active' },
]

/**
 * Level IV accounts under a typed Level III category (Supplier / Customer / Bank / Cash).
 */
export default function CoaTypedAccountsList() {
  const { accountSlug, glcl3Code: glcl3CodeParam } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const config = getCoaAccountTypeConfig(accountSlug)
  const glcl3Code = Number(glcl3CodeParam)

  const { rows: l3Rows, loading: loadingL3, error: errorL3, refresh: refreshL3 } = useGlcl3List()
  const { rows: l4All, loading: loadingL4, error: errorL4, refresh: refreshL4 } = useGlcl4List()

  const parentL3 = useMemo(
    () => (l3Rows || []).find((r) => Number(r.GLCL3Code) === glcl3Code) || null,
    [l3Rows, glcl3Code]
  )

  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState('GLCL4Code')
  const [sortDir, setSortDir] = useState('asc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState('create')
  const [formData, setFormData] = useState(emptyGlcl4())
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  const underL3 = useMemo(
    () => (l4All || []).filter((r) => Number(r.GLCL3Code) === glcl3Code),
    [l4All, glcl3Code]
  )

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    let list = underL3
    if (term) {
      list = list.filter((row) =>
        [row.GLCL4Code, row.GLCL4Abbr, row.GLCL4Name, row.CPerson, row.Mobile, row.Email]
          .map((v) => String(v ?? '').toLowerCase())
          .join(' ')
          .includes(term)
      )
    }
    list = [...list].sort((a, b) => {
      let av = a[sortKey]
      let bv = b[sortKey]
      if (sortKey === 'GLCL4Code' || sortKey === 'IsActive' || sortKey === 'IsLocked') {
        av = sortKey === 'GLCL4Code' ? Number(av) || 0 : av ? 1 : 0
        bv = sortKey === 'GLCL4Code' ? Number(bv) || 0 : bv ? 1 : 0
      } else {
        av = String(av ?? '').toLowerCase()
        bv = String(bv ?? '').toLowerCase()
      }
      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })
    return list
  }, [underL3, search, sortKey, sortDir])

  useEffect(() => {
    setPage(1)
  }, [search, pageSize, glcl3Code])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, currentPage, pageSize])

  const handleSort = useCallback((key) => {
    setSortKey((prev) => {
      if (prev === key) {
        setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
        return prev
      }
      setSortDir('asc')
      return key
    })
    setPage(1)
  }, [])

  const sortIndicator = (key) => {
    if (sortKey !== key) return ''
    return sortDir === 'asc' ? ' ▲' : ' ▼'
  }

  const buildCreateDefaults = async () => {
    if (!parentL3) return emptyGlcl4()
    let suffix =
      (await glclMaService.getNextGlcl4Local({
        pGLCL3Code: parentL3.GLCL3Code,
        pGLCL4Abbr: parentL3.GLCL3Abbr,
      })) || ''
    if (!suffix) {
      suffix = suggestNextGlcl4Suffix(underL3, parentL3.GLCL3Abbr, parentL3.GLCL3Code)
    }
    return {
      ...emptyGlcl4(),
      GLCL1Code: parentL3.GLCL1Code || 0,
      GLCL1Type: parentL3.GLCL1Type || '',
      GLCL1NameXX: parentL3.GLCL1NameXX || '',
      GLCL2Code: parentL3.GLCL2Code || 0,
      GLCL2NameXX: parentL3.GLCL2NameXX || '',
      GLCL3Code: parentL3.GLCL3Code,
      GLCL3Name: parentL3.GLCL3Name,
      GLCL3Type: parentL3.GLCL3Type,
      GLCL3Abbr: parentL3.GLCL3Abbr,
      GLCL4Type: parentL3.GLCL3Type,
      GLCL3NameXX: parentL3.GLCL3NameXX || `${parentL3.GLCL3Abbr} [${parentL3.GLCL3Name}]`,
      AbbrSuffix: suffix,
      GLCL4Abbr: buildGlcl4Abbr(parentL3.GLCL3Abbr, suffix),
      IsActive: true,
    }
  }

  const openCreate = async () => {
    setFormMode('create')
    setFormData(await buildCreateDefaults())
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
  }

  const openEdit = (row) => {
    if (row.IsLocked) return
    if (!row.IsActive) return
    const parentAbbr = parentL3?.GLCL3Abbr || ''
    const local = padFourDigits(extractAbbrSuffix(row.GLCL4Abbr, parentAbbr))
    setFormMode('edit')
    setFormData({
      ...normalizeGlcl4(row),
      GLCL3Abbr: parentAbbr || row.GLCL3Abbr || '',
      GLCL4Type: row.GLCL4Type || row.GLCL3Type || parentL3?.GLCL3Type || '',
      AbbrSuffix: local,
      GLCL4Abbr: buildGlcl4Abbr(parentAbbr || row.GLCL3Abbr, local) || row.GLCL4Abbr,
    })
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
    const validationErrors = validateGlcl4Form(formData, { requireParents: false })
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors)
      setSubmitError('Validation Failed')
      return
    }

    if (formMode === 'edit') {
      const duplicate = underL3.find(
        (r) =>
          Number(r.GLCL4Code) !== Number(formData.GLCL4Code) &&
          String(r.GLCL4Name || '')
            .trim()
            .toLowerCase() === String(formData.GLCL4Name || '').trim().toLowerCase()
      )
      if (duplicate) {
        setFormErrors({ GLCL4Name: 'Another account already uses this name' })
        setSubmitError('Duplicate name')
        return
      }
    }

    const parentAbbr = parentL3?.GLCL3Abbr || formData.GLCL3Abbr || ''
    const payload = {
      ...formData,
      GLCL4Abbr: buildGlcl4Abbr(parentAbbr, formData.AbbrSuffix || extractAbbrSuffix(formData.GLCL4Abbr, parentAbbr)),
      GLCL3Type: parentL3?.GLCL3Type || formData.GLCL3Type,
      GLCL4Type: formData.GLCL4Type || parentL3?.GLCL3Type,
      IsActive: formMode === 'create' ? true : formData.IsActive,
    }

    setSubmitting(true)
    setSubmitError(null)
    try {
      if (formMode === 'edit') {
        await glcl4Service.update(payload, user)
      } else {
        await glcl4Service.create(payload, user)
      }
      glAccountLookupService.clearCache()
      closeForm()
      refreshL4()
    } catch (err) {
      const data = err.response?.data
      setSubmitError(Array.isArray(data) ? data.join(', ') : data || err.message || 'Save Failed')
    } finally {
      setSubmitting(false)
    }
  }

  const refresh = () => {
    refreshL3()
    refreshL4()
  }

  const loading = loadingL3 || loadingL4
  const error = errorL3 || errorL4

  if (!config) {
    return <Navigate to="/dashboard" replace />
  }

  if (!loadingL3 && !parentL3) {
    return (
      <div className="page">
        <PageError
          message={`Level III category ${glcl3Code} was not found.`}
          onRetry={() => navigate(coaTypedRoutes(config.slug).list)}
        />
      </div>
    )
  }

  if (parentL3 && String(parentL3.GLCL3Type || '').toUpperCase() !== config.type) {
    return (
      <div className="page">
        <PageError
          message={`Category type is ${parentL3.GLCL3Type}, expected ${config.type}.`}
          onRetry={() => navigate(coaTypedRoutes(config.slug).list)}
        />
      </div>
    )
  }

  const showPartyCols = config.showPartyPanel
  const columns = showPartyCols
    ? SORTABLE_COLUMNS
    : SORTABLE_COLUMNS.filter((c) => c.key !== 'CPerson' && c.key !== 'Mobile')

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <p className="page__breadcrumb">
            <Link to={coaTypedRoutes(config.slug).list}>{config.title}</Link>
            {' / '}
            Accounts
          </p>
          <h1>
            {config.singular} Accounts
            {parentL3 ? ` — ${parentL3.GLCL3Name}` : ''}
          </h1>
          <p>
            Level IV (tSTG_GLCL4) under <strong>{parentL3?.GLCL3Abbr}</strong> (
            {parentL3?.GLCL3Type}).
          </p>
        </div>
        <Button onClick={openCreate} disabled={!parentL3}>
          Add {config.singular}
        </Button>
      </header>

      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder="Search accounts..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Button type="button" variant="ghost" onClick={refresh} disabled={loading}>
          Refresh
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={loading || filtered.length === 0}
          onClick={() =>
            exportToCsv(`${config.slug}-${glcl3Code}-accounts.csv`, EXPORT_COLUMNS, filtered)
          }
        >
          Export CSV
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={loading || filtered.length === 0}
          onClick={() =>
            exportToExcel(`${config.slug}-${glcl3Code}-accounts.xls`, EXPORT_COLUMNS, filtered)
          }
        >
          Export Excel
        </Button>
        <Button type="button" variant="ghost" onClick={() => navigate(coaTypedRoutes(config.slug).list)}>
          Back
        </Button>
      </div>

      {loading && <PageLoader message="Loading accounts..." />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && underL3.length === 0 && (
        <EmptyState message={`No ${config.singular.toLowerCase()} accounts under this category yet.`} />
      )}

      {!loading && !error && pageRows.length > 0 && (
        <>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  {columns.map(({ key, label }) => (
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
                  <tr
                    key={row.GLCL4Code}
                    className={[
                      !row.IsActive ? 'data-table__row--inactive' : '',
                      row.IsActive && !row.IsLocked ? 'data-table__row--clickable' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onDoubleClick={() => {
                      if (row.IsActive && !row.IsLocked) openEdit(row)
                    }}
                  >
                    <td>{formatText(row.GLCL4Code)}</td>
                    <td>{formatText(row.GLCL4Abbr)}</td>
                    <td>{formatText(row.GLCL4Name)}</td>
                    {showPartyCols && <td>{formatText(row.CPerson)}</td>}
                    {showPartyCols && <td>{formatText(row.Mobile)}</td>}
                    <td>
                      <span className={`badge ${row.IsActive ? 'badge--success' : 'badge--muted'}`}>
                        {formatBoolean(row.IsActive)}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${row.IsLocked ? 'badge--warning' : 'badge--muted'}`}>
                        {formatBoolean(row.IsLocked)}
                      </span>
                    </td>
                    <td className="data-table__actions">
                      {row.IsLocked || !row.IsActive ? (
                        <span className="btn btn--ghost btn--sm btn--disabled">Edit</span>
                      ) : (
                        <button type="button" className="btn btn--ghost btn--sm" onClick={() => openEdit(row)}>
                          Edit
                        </button>
                      )}
                      {config.showItemRates && isPartyType(row.GLCL3Type || parentL3?.GLCL3Type) && (
                        <Link
                          className="btn btn--ghost btn--sm"
                          to={coaItemRateRoute(row.GLCL4Code)}
                        >
                          Item Rates
                        </Link>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid-pagination">
            <span className="grid-pagination__info">
              Showing {(currentPage - 1) * pageSize + 1}–
              {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length}
            </span>
            <div className="grid-pagination__controls">
              <label className="grid-pagination__size">
                Rows
                <select
                  value={pageSize}
                  onChange={(e) => setPageSize(Number(e.target.value))}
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
                onClick={() => setPage((p) => p - 1)}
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
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}

      <FormModal
        isOpen={formOpen}
        title={
          formMode === 'edit'
            ? `Edit ${config.singular}`
            : `Add ${config.singular}`
        }
        onClose={closeForm}
        size="xl"
      >
        {submitError && <div className="alert alert--error">{submitError}</div>}
        <form id="coa-typed-l4-form" onSubmit={handleSubmit}>
          <Glcl4FormFields
            formData={formData}
            errors={formErrors}
            onChange={handleFieldChange}
            isEdit={formMode === 'edit'}
            glcl3Options={parentL3 ? [parentL3] : []}
            lockParents
            lockParentL3
            forceMinimal={!config.showPartyPanel}
            showTypeSelect={false}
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
    </div>
  )
}
