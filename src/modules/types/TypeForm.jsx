import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useType } from '../../hooks/useTypes'
import { emptyType, normalizeType, typeService } from '../../services/typeService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import { TypeFormFields, validateTypeForm } from './TypeFormFields'
import Button from '../../components/common/Button'
import { PageLoader, PageError } from '../../components/common/PageState'

/**
 * Type Add / Edit page.
 *
 * Routing:
 *   /setups/types/new       → create (typeCode = 0)
 *   /setups/types/edit/:id  → edit (loads GettSC_IMTypeByCodeAsync)
 *
 * Save: validate → typeService.create|update → SaveUpdatetSC_IMTypeAsync
 */
export default function TypeForm({ mode }) {
  const { id } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user } = useAuth()
  const { type, loading, error } = useType(isEdit ? id : null)

  const [formData, setFormData] = useState(emptyType())
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  useEffect(() => {
    if (isEdit && type) {
      setFormData(normalizeType(type))
    }
  }, [isEdit, type])

  const handleFieldChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    setSubmitError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateTypeForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    try {
      if (isEdit) {
        await typeService.update(formData, user)
      } else {
        await typeService.create(formData, user)
      }
      navigate(ROUTES.TYPES)
    } catch (err) {
      const data = err.response?.data
      if (Array.isArray(data)) {
        setSubmitError(data.join(', '))
      } else {
        setSubmitError(data || err.message || 'Failed to save type')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <PageLoader message="Loading type..." />
  if (isEdit && error) return <PageError message={error} />
  if (isEdit && type?.IsLocked) {
    return (
      <div className="page">
        <div className="alert alert--error">
          This type is locked and cannot be edited.
        </div>
        <Link to={ROUTES.TYPES} className="btn btn--ghost">
          Back to List
        </Link>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1>{isEdit ? 'Edit Type' : 'Add Type'}</h1>
        <p>
          {isEdit
            ? `Updating type #${id} via SaveUpdatetSC_IMTypeAsync (pIsForSave: false)`
            : 'Creating type via SaveUpdatetSC_IMTypeAsync (pIsForSave: true, TypeCode: 0)'}
        </p>
      </header>

      {submitError && <div className="alert alert--error">{submitError}</div>}

      <form onSubmit={handleSubmit} className="form-card">
        <TypeFormFields
          formData={formData}
          errors={errors}
          onChange={handleFieldChange}
        />
        <div className="form-card__actions">
          <Link to={ROUTES.TYPES} className="btn btn--ghost">
            Cancel
          </Link>
          <Button type="submit" loading={submitting}>
            {isEdit ? 'Save Type' : 'Add Type'}
          </Button>
        </div>
      </form>
    </div>
  )
}
