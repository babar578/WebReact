import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../../hooks/useStores'
import { emptyStore, normalizeStore, storeService } from '../../services/storeService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import { StoreFormFields, validateStoreForm } from './StoreFormFields'
import Button from '../../components/common/Button'
import { PageLoader, PageError } from '../../components/common/PageState'

/**
 * Store Add / Edit page.
 *
 * Routing:
 *   /setups/stores/new       → create (storeCode = 0)
 *   /setups/stores/edit/:id  → edit (loads GettSC_IMStoreByCodeAsync)
 *
 * Save: validate → storeService.create|update → SaveUpdatetSC_IMStoreAsync
 */
export default function StoreForm({ mode }) {
  const { id } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user } = useAuth()
  const { store, loading, error } = useStore(isEdit ? id : null)

  const [formData, setFormData] = useState(emptyStore())
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  useEffect(() => {
    if (isEdit && store) {
      setFormData(normalizeStore(store))
    }
  }, [isEdit, store])

  const handleFieldChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    setSubmitError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (submitting) return

    const validationErrors = validateStoreForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    try {
      if (isEdit) {
        await storeService.update(formData, user)
      } else {
        await storeService.create(formData, user)
      }
      navigate(ROUTES.STORES)
    } catch (err) {
      const data = err.response?.data
      if (Array.isArray(data)) {
        setSubmitError(data.join(', '))
      } else {
        setSubmitError(data || err.message || 'Failed to save store')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <PageLoader message="Loading store..." />
  if (isEdit && error) return <PageError message={error} />
  if (isEdit && store?.IsLocked) {
    return (
      <div className="page">
        <div className="alert alert--error">
          This store is locked and cannot be edited.
        </div>
        <Link to={ROUTES.STORES} className="btn btn--ghost">
          Back to List
        </Link>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1>{isEdit ? 'Edit Store' : 'Add Store'}</h1>
        <p>
          {isEdit
            ? `Updating store #${id} via SaveUpdatetSC_IMStoreAsync (pIsForSave: false)`
            : 'Creating store via SaveUpdatetSC_IMStoreAsync (pIsForSave: true, StoreCode: 0)'}
        </p>
      </header>

      {submitError && <div className="alert alert--error">{submitError}</div>}

      <form onSubmit={handleSubmit} className="form-card">
        <StoreFormFields
          formData={formData}
          errors={errors}
          onChange={handleFieldChange}
        />
        <div className="form-card__actions">
          <Link to={ROUTES.STORES} className="btn btn--ghost">
            Cancel
          </Link>
          <Button type="submit" loading={submitting}>
            {isEdit ? 'Save Store' : 'Add Store'}
          </Button>
        </div>
      </form>
    </div>
  )
}
