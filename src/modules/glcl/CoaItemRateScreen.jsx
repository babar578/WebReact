import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useGlcl4List } from '../../hooks/useGlcl4'
import { isPartyType } from '../../constants/coaAccountTypes'
import {
  emptyGlcl4ItemRate,
  glcl4ItemRateService,
} from '../../services/glcl4ItemRateService'
import { imcl4Service } from '../../services/imcl4Service'
import FormModal from '../../components/common/FormModal'
import FormField from '../../components/common/FormField'
import ConfirmModal from '../../components/common/ConfirmModal'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatBoolean, formatText } from '../../utils/formatters'

/**
 * Item rates for a CUSTOMER / VENDOR Level-4 account.
 */
export default function CoaItemRateScreen() {
  const { glcl4Code: glcl4CodeParam } = useParams()
  const glcl4Code = Number(glcl4CodeParam)
  const navigate = useNavigate()
  const { user } = useAuth()

  const { rows: l4Rows, loading: loadingL4 } = useGlcl4List()
  const account = useMemo(
    () => (l4Rows || []).find((r) => Number(r.GLCL4Code) === glcl4Code) || null,
    [l4Rows, glcl4Code]
  )

  const [rows, setRows] = useState([])
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [formOpen, setFormOpen] = useState(false)
  const [formMode, setFormMode] = useState('create')
  const [formData, setFormData] = useState(emptyGlcl4ItemRate())
  const [formErrors, setFormErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const accountType = String(account?.GLCL3Type || account?.GLCL4Type || '').toUpperCase()
  const allowed = isPartyType(accountType)

  const refresh = useCallback(async () => {
    if (!glcl4Code) return
    setLoading(true)
    setError(null)
    try {
      const [rateRows, itemRows] = await Promise.all([
        glcl4ItemRateService.getByGlcl4Code(glcl4Code),
        imcl4Service.getAll().catch(() => []),
      ])
      setRows(rateRows)
      setItems(itemRows || [])
    } catch (err) {
      setError(err.message || 'Failed to load item rates')
      setRows([])
    } finally {
      setLoading(false)
    }
  }, [glcl4Code])

  useEffect(() => {
    refresh()
  }, [refresh])

  const openCreate = () => {
    setFormMode('create')
    setFormData({
      ...emptyGlcl4ItemRate(),
      GLCL4Code: glcl4Code,
      GLCL4Name: account?.GLCL4Name || '',
      IsActive: true,
    })
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
  }

  const openEdit = (row) => {
    setFormMode('edit')
    setFormData({ ...emptyGlcl4ItemRate(), ...row })
    setFormErrors({})
    setSubmitError(null)
    setFormOpen(true)
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    if (name === 'IMCL4Code') {
      const code = Number(value) || 0
      const item = items.find((i) => Number(i.IMCL4Code) === code)
      setFormData((prev) => ({
        ...prev,
        IMCL4Code: code,
        IMCL4Name: item?.IMCL4Name || '',
      }))
      return
    }
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : type === 'number' ? value : value,
    }))
  }

  const validate = () => {
    const errors = {}
    if (!formData.IMCL4Code) errors.IMCL4Code = 'Item is required'
    if (Number(formData.ItemRate) < 0) errors.ItemRate = 'Rate must be ≥ 0'
    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const errors = validate()
    if (Object.keys(errors).length) {
      setFormErrors(errors)
      setSubmitError('Validation Failed')
      return
    }
    setSubmitting(true)
    setSubmitError(null)
    try {
      if (formMode === 'edit') {
        await glcl4ItemRateService.update(formData, user)
      } else {
        await glcl4ItemRateService.create(formData, user)
      }
      setFormOpen(false)
      refresh()
    } catch (err) {
      const data = err.response?.data
      setSubmitError(Array.isArray(data) ? data.join(', ') : data || err.message || 'Save Failed')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await glcl4ItemRateService.delete(
        deleteTarget.GLCL4ItemRateCode,
        deleteTarget,
        user
      )
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      setError(err.message || 'Delete Failed')
      setDeleteTarget(null)
    } finally {
      setDeleting(false)
    }
  }

  if (!loadingL4 && account && !allowed) {
    return (
      <div className="page">
        <PageError
          message="Item Rates are only available for CUSTOMER and VENDOR accounts."
          onRetry={() => navigate(-1)}
        />
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <p className="page__breadcrumb">
            <button type="button" className="link-button" onClick={() => navigate(-1)}>
              Back
            </button>
            {' / '}
            Item Rates
          </p>
          <h1>Item Rates — {account?.GLCL4Name || glcl4Code}</h1>
          <p>
            Special rates for <strong>{account?.GLCL4Abbr}</strong> (
            {accountType || '…'}).
          </p>
        </div>
        <Button onClick={openCreate} disabled={!account || !allowed}>
          Add Rate
        </Button>
      </header>

      <div className="grid-toolbar">
        <Button type="button" variant="ghost" onClick={refresh} disabled={loading}>
          Refresh
        </Button>
        <Link className="btn btn--ghost" to={-1} onClick={(e) => { e.preventDefault(); navigate(-1) }}>
          Back
        </Link>
      </div>

      {(loading || loadingL4) && <PageLoader message="Loading item rates..." />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && rows.length === 0 && (
        <EmptyState message="No item rates for this account." />
      )}

      {!loading && !error && rows.length > 0 && (
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Item</th>
                <th>Rate</th>
                <th>Active</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.GLCL4ItemRateCode || `${row.IMCL4Code}-${row.ItemRate}`}>
                  <td>{formatText(row.GLCL4ItemRateCode)}</td>
                  <td>
                    {formatText(row.IMCL4Name || row.IMCL4Code)}
                  </td>
                  <td>{formatText(row.ItemRate)}</td>
                  <td>
                    <span className={`badge ${row.IsActive ? 'badge--success' : 'badge--muted'}`}>
                      {formatBoolean(row.IsActive)}
                    </span>
                  </td>
                  <td className="data-table__actions">
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => openEdit(row)}>
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn--danger btn--sm"
                      onClick={() => setDeleteTarget(row)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <FormModal
        isOpen={formOpen}
        title={formMode === 'edit' ? 'Edit Item Rate' : 'Add Item Rate'}
        onClose={() => setFormOpen(false)}
        size="md"
      >
        {submitError && <div className="alert alert--error">{submitError}</div>}
        <form onSubmit={handleSubmit}>
          <div className="user-form__grid">
            <FormField
              label="Item"
              name="IMCL4Code"
              as="select"
              value={formData.IMCL4Code || ''}
              onChange={handleChange}
              error={formErrors.IMCL4Code}
              required
            >
              <option value="">Select item...</option>
              {items.map((item) => (
                <option key={item.IMCL4Code} value={item.IMCL4Code}>
                  {item.IMCL4Name || item.IMCL4Code}
                </option>
              ))}
            </FormField>
            <FormField
              label="Rate"
              name="ItemRate"
              type="number"
              value={formData.ItemRate}
              onChange={handleChange}
              error={formErrors.ItemRate}
              required
            />
          </div>
          <div className="user-form__checkboxes">
            <label className="checkbox-field">
              <input
                type="checkbox"
                name="IsActive"
                checked={formData.IsActive}
                onChange={handleChange}
              />
              Is Active
            </label>
          </div>
          <div className="modal__footer modal__footer--inline">
            <Button type="button" variant="ghost" onClick={() => setFormOpen(false)}>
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
        title="Delete Item Rate"
        message="Delete this item rate?"
        confirmLabel={deleting ? 'Processing...' : 'Delete'}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
