import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useImcl4List } from '../../hooks/useImcl4'
import { useImcl1List } from '../../hooks/useImcl1'
import { useImcl2List } from '../../hooks/useImcl2'
import { useImcl3List } from '../../hooks/useImcl3'
import { useGroups } from '../../hooks/useGroups'
import { useUnits } from '../../hooks/useUnits'
import { useTypes } from '../../hooks/useTypes'
import { useTaxes } from '../../hooks/useTaxes'
import { useShops } from '../../hooks/useShops'
import { emptyImcl4, imcl4Service, normalizeImcl4 } from '../../services/imcl4Service'
import { imcl1Service } from '../../services/imcl1Service'
import { imcl2Service } from '../../services/imcl2Service'
import { imcl3Service } from '../../services/imcl3Service'
import { groupLookupService } from '../../services/groupLookupService'
import { unitLookupService } from '../../services/unitLookupService'
import { typeLookupService } from '../../services/typeLookupService'
import { taxLookupService } from '../../services/taxLookupService'
import { shopLookupService } from '../../services/shopLookupService'
import { useAuth } from '../../context/AuthContext'
import ConfirmModal from '../../components/common/ConfirmModal'
import FormModal from '../../components/common/FormModal'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatBoolean, formatNumber, formatText } from '../../utils/formatters'
import { Imcl4FormFields, validateImcl4Form } from './Imcl4FormFields'

const FILTER_STORAGE_KEY = 'imcl4_list_filters'
const PAGE_SIZE_OPTIONS = [10, 25, 50]

const SORTABLE_COLUMNS = [
  { key: 'IMCL4Code', label: 'Item Code' },
  { key: 'IMCL4Name', label: 'Item Name' },
  { key: 'GroupName', label: 'Group' },
  { key: 'UnitName', label: 'Unit' },
  { key: 'TypeName', label: 'Type' },
  { key: 'PriceSales', label: 'Sales Price' },
  { key: 'PricePurchase', label: 'Purchase Price' },
  { key: 'IsActive', label: 'Active' },
]

function loadSavedFilters() {
  try {
    const raw = sessionStorage.getItem(FILTER_STORAGE_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return { search: '', sortKey: 'IMCL4Code', sortDir: 'asc', page: 1, pageSize: 10 }
}

const FORM_TITLES = {
  create: 'Add Item - Level 4',
  edit: 'Edit Item - Level 4',
  view: 'View Item - Level 4',
}

/**
 * IMCL4 List — Items with full cascading IMCL1 → IMCL2 → IMCL3 and setup lookups.
 * Query params from IMCL3 double-click pre-select and lock parent dropdowns.
 */
export default function Imcl4List() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [searchParams, setSearchParams] = useSearchParams()
  const { rows, loading, error, refresh } = useImcl4List()
  const { rows: imcl1Options } = useImcl1List()
  const { rows: imcl2Options } = useImcl2List()
  const { rows: imcl3Options } = useImcl3List()
  const { groups, loading: groupsLoading, refresh: refreshGroups } = useGroups()
  const { units, loading: unitsLoading, refresh: refreshUnits } = useUnits()
  const { types, loading: typesLoading, refresh: refreshTypes } = useTypes()
  const { taxes, loading: taxesLoading, refresh: refreshTaxes } = useTaxes()
  const { shops, loading: shopsLoading, refresh: refreshShops } = useShops()

  const groupOptions = useMemo(() => groupLookupService.toOptions(groups), [groups])
  const unitOptions = useMemo(() => unitLookupService.toOptions(units), [units])
  const typeOptions = useMemo(() => typeLookupService.toOptions(types), [types])
  const taxOptions = useMemo(() => taxLookupService.toOptions(taxes), [taxes])
  const storeOptions = useMemo(() => shopLookupService.toOptions(shops), [shops])

  const [filters, setFilters] = useState(loadSavedFilters)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState(null)

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState('create')
  const [formData, setFormData] = useState(emptyImcl4())
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [lockParents, setLockParents] = useState(false)
  const createFromImcl3Handled = useRef(false)
  const createIntentKeyRef = useRef('')

  useEffect(() => {
    sessionStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filters))
  }, [filters])

  /** Refresh setup masters when the popup opens (same APIs as Units/Types/Taxes/Shops lists). */
  useEffect(() => {
    if (!formOpen) return
    refreshGroups()
    refreshUnits()
    refreshTypes()
    refreshTaxes()
    refreshShops()
  }, [formOpen, refreshGroups, refreshUnits, refreshTypes, refreshTaxes, refreshShops])

  /** Popup navigation from IMCL3 grid double-click — open Add form with parents pre-filled. */
  useEffect(() => {
    const fromState = location.state?.imcl4Create
    const shouldCreate = searchParams.get('create') === '1' || Boolean(fromState)
    const imcl3Code = Number(searchParams.get('imcL3Code') || fromState?.imcl3Code)
    const intentKey = `${shouldCreate}-${imcl3Code}`

    if (!shouldCreate || !imcl3Code) return

    if (createIntentKeyRef.current !== intentKey) {
      createFromImcl3Handled.current = false
      createIntentKeyRef.current = intentKey
    }

    if (createFromImcl3Handled.current) return

    let cancelled = false

    const openCreateFromImcl3 = async () => {
      const lock = searchParams.get('lockParents') === '1' || Boolean(fromState?.lockParents)

      // Seed from URL / navigation state first (always set on IMCL3 double-click)
      let l1Code = Number(searchParams.get('imcL1Code') || fromState?.imcl1Code) || 0
      let l1Name = fromState?.imcl1Name || ''
      let l2Code = Number(searchParams.get('imcL2Code') || fromState?.imcl2Code) || 0
      let l2Name = fromState?.imcl2Name || ''
      let l3Code = imcl3Code
      let l3Name = fromState?.imcl3Name || ''

      try {
        let parentL3 = imcl3Options.find((o) => Number(o.IMCL3Code) === imcl3Code)
        if (!parentL3) {
          try {
            parentL3 = await imcl3Service.getByCode(imcl3Code)
          } catch {
            parentL3 = null
          }
        }
        if (parentL3) {
          l3Code = Number(parentL3.IMCL3Code) || l3Code
          l3Name = parentL3.IMCL3Name || l3Name
          l2Code = l2Code || Number(parentL3.IMCL2Code) || 0
          l2Name = l2Name || parentL3.IMCL2Name || ''
        }

        const resolvedL2Code = l2Code
        if (resolvedL2Code) {
          let parentL2 = imcl2Options.find((o) => Number(o.IMCL2Code) === resolvedL2Code)
          if (!parentL2) {
            try {
              parentL2 = await imcl2Service.getByCode(resolvedL2Code)
            } catch {
              parentL2 = null
            }
          }
          if (parentL2) {
            l2Code = Number(parentL2.IMCL2Code) || l2Code
            l2Name = parentL2.IMCL2Name || l2Name
            l1Code = l1Code || Number(parentL2.IMCL1Code) || 0
            l1Name = l1Name || parentL2.IMCL1Name || ''
          }
        }

        if (l1Code) {
          let parentL1 = imcl1Options.find((o) => Number(o.IMCL1Code) === l1Code)
          if (!parentL1) {
            try {
              parentL1 = await imcl1Service.getByCode(l1Code)
            } catch {
              parentL1 = null
            }
          }
          if (parentL1) {
            l1Code = Number(parentL1.IMCL1Code) || l1Code
            l1Name = parentL1.IMCL1Name || l1Name
          }
        }
      } catch {
        /* keep URL / state seed values */
      }

      if (cancelled) return
      createFromImcl3Handled.current = true

      setFormMode('create')
      setLockParents(lock)
      setFormData({
        ...emptyImcl4(),
        IMCL1Code: l1Code,
        IMCL1Name: l1Name,
        IMCL2Code: l2Code,
        IMCL2Name: l2Name,
        IMCL3Code: l3Code,
        IMCL3Name: l3Name,
      })
      setFormErrors({})
      setSubmitError(null)
      setFormOpen(true)

      if (searchParams.get('create') === '1') {
        setSearchParams({}, { replace: true })
      }
      if (fromState) {
        navigate(location.pathname, { replace: true, state: null })
      }
    }

    openCreateFromImcl3()
    return () => { cancelled = true }
  }, [
    searchParams,
    location.state,
    location.pathname,
    imcl1Options,
    imcl2Options,
    imcl3Options,
    setSearchParams,
    navigate,
  ])

  const filtered = useMemo(() => {
    const term = filters.search.trim().toLowerCase()
    let list = rows
    if (term) {
      list = list.filter((row) =>
        [
          row.IMCL4Code, row.IMCL4Name, row.GroupName, row.UnitName, row.TypeName,
          row.PriceSales, row.PricePurchase,
        ]
          .map((v) => String(v ?? '').toLowerCase())
          .join(' ')
          .includes(term)
      )
    }
    const { sortKey, sortDir } = filters
    return [...list].sort((a, b) => {
      let av = a[sortKey]
      let bv = b[sortKey]
      if (['IMCL4Code', 'PriceSales', 'PricePurchase'].includes(sortKey)) {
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
    setLockParents(false)
    setFormData(emptyImcl4())
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
  }

  const openEdit = (row) => {
    if (row.IsLocked) return
    setFormMode('edit')
    setLockParents(true)
    setFormData(normalizeImcl4(row))
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
  }

  const openView = (row) => {
    setFormMode('view')
    setLockParents(true)
    setFormData(normalizeImcl4(row))
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
  }

  /** Back-fill parent names/codes when hierarchy lists finish loading after popup open. */
  useEffect(() => {
    if (!formOpen || !lockParents) return

    const l3 = imcl3Options.find((o) => Number(o.IMCL3Code) === Number(formData.IMCL3Code))
    const l2 = imcl2Options.find((o) =>
      Number(o.IMCL2Code) === Number(formData.IMCL2Code || l3?.IMCL2Code)
    )
    const l1 = imcl1Options.find((o) =>
      Number(o.IMCL1Code) === Number(formData.IMCL1Code || l2?.IMCL1Code)
    )

    if (!l3 && !l2 && !l1) return

    const nextL1Code = Number(formData.IMCL1Code) || Number(l1?.IMCL1Code) || Number(l2?.IMCL1Code) || 0
    const nextL2Code = Number(formData.IMCL2Code) || Number(l2?.IMCL2Code) || Number(l3?.IMCL2Code) || 0
    const nextL3Code = Number(formData.IMCL3Code) || Number(l3?.IMCL3Code) || 0

    if (
      nextL1Code === Number(formData.IMCL1Code)
      && nextL2Code === Number(formData.IMCL2Code)
      && nextL3Code === Number(formData.IMCL3Code)
      && formData.IMCL1Name
      && formData.IMCL2Name
      && formData.IMCL3Name
    ) {
      return
    }

    setFormData((prev) => ({
      ...prev,
      IMCL1Code: nextL1Code,
      IMCL1Name: prev.IMCL1Name || l1?.IMCL1Name || '',
      IMCL2Code: nextL2Code,
      IMCL2Name: prev.IMCL2Name || l2?.IMCL2Name || l3?.IMCL2Name || '',
      IMCL3Code: nextL3Code,
      IMCL3Name: prev.IMCL3Name || l3?.IMCL3Name || '',
    }))
  }, [
    formOpen,
    lockParents,
    formData.IMCL1Code,
    formData.IMCL2Code,
    formData.IMCL3Code,
    formData.IMCL1Name,
    formData.IMCL2Name,
    formData.IMCL3Name,
    imcl1Options,
    imcl2Options,
    imcl3Options,
  ])

  const closeForm = () => {
    setFormOpen(false)
    setLockParents(false)
    setSubmitError(null)
    createFromImcl3Handled.current = false
    createIntentKeyRef.current = ''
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
    const validationErrors = validateImcl4Form(formData)
    if (Object.keys(validationErrors).length > 0) {
      setFormErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }
    setSubmitting(true)
    setSubmitError(null)
    try {
      await imcl4Service.save(formData, { isForSave: formMode === 'create', auditUser: user })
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
      await imcl4Service.delete(deleteTarget.IMCL4Code, deleteTarget, user)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      const message = err.response?.data || err.message || 'Failed to delete'
      setDeleteError(typeof message === 'string' ? message : 'Failed to delete')
    } finally {
      setDeleting(false)
    }
  }

  const sortIndicator = (key) => (filters.sortKey !== key ? '' : filters.sortDir === 'asc' ? ' ▲' : ' ▼')
  const isReadOnly = formMode === 'view'

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Item - Level 4</h1>
          <p>Items (IMCL4) — full item master with classification hierarchy and lookups.</p>
        </div>
        <Button onClick={openCreate}>Add Item</Button>
      </header>

      <div className="grid-toolbar">
        <input type="search" className="grid-toolbar__search form-field__input" placeholder="Search items..."
          value={filters.search} onChange={(e) => setFilters((prev) => ({ ...prev, search: e.target.value, page: 1 }))} />
        <Button type="button" variant="ghost" onClick={refresh} disabled={loading}>Refresh</Button>
      </div>

      {deleteError && <div className="alert alert--error">{deleteError}</div>}
      {loading && <PageLoader message="Loading items..." />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && rows.length === 0 && <EmptyState message="No items found." />}
      {!loading && !error && rows.length > 0 && filtered.length === 0 && <EmptyState message="No items match your search." />}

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
                  <tr key={row.IMCL4Code}>
                    <td>{formatText(row.IMCL4Code)}</td>
                    <td>{formatText(row.IMCL4Name)}</td>
                    <td>{formatText(row.GroupName)}</td>
                    <td>{formatText(row.UnitName)}</td>
                    <td>{formatText(row.TypeName)}</td>
                    <td>{formatNumber(row.PriceSales)}</td>
                    <td>{formatNumber(row.PricePurchase)}</td>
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

      <FormModal isOpen={formOpen} title={FORM_TITLES[formMode]} onClose={closeForm} size="xl">
        {submitError && <div className="alert alert--error">{submitError}</div>}
        <form id="imcl4-form" onSubmit={isReadOnly ? (e) => e.preventDefault() : handleSubmit}>
          <Imcl4FormFields
            formData={formData}
            errors={formErrors}
            onChange={handleFieldChange}
            readOnly={isReadOnly}
            isEdit={formMode === 'edit'}
            imcl1Options={imcl1Options}
            imcl2Options={imcl2Options}
            imcl3Options={imcl3Options}
            groupOptions={groupOptions}
            groupsLoading={groupsLoading}
            unitOptions={unitOptions}
            unitsLoading={unitsLoading}
            typeOptions={typeOptions}
            typesLoading={typesLoading}
            storeOptions={storeOptions}
            storesLoading={shopsLoading}
            taxOptions={taxOptions}
            taxesLoading={taxesLoading}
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

      <ConfirmModal isOpen={Boolean(deleteTarget)} title="Delete Item"
        message="Are you sure you want to delete this item?"
        confirmLabel={deleting ? 'Processing...' : 'Yes'} cancelLabel="No"
        onCancel={() => setDeleteTarget(null)} onConfirm={handleDeleteConfirm} />
    </div>
  )
}
