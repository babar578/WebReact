import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useUnit } from '../../hooks/useUnits'
import { emptyUnit, normalizeUnit, unitService } from '../../services/unitService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import { UnitFormFields, validateUnitForm } from './UnitFormFields'
import Button from '../../components/common/Button'
import { PageLoader, PageError } from '../../components/common/PageState'

/**
 * Unit Add / Edit page.
 *
 * Routing:
 *   /setups/units/new       → create (unitCode = 0)
 *   /setups/units/edit/:id  → edit (loads GettSC_IMUnitByCodeAsync)
 *
 * Save: validate → unitService.create|update → SaveUpdateTSC_IMUnitAsync
 */
export default function UnitForm({ mode }) {
  const { id } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user } = useAuth()
  const { unit, loading, error } = useUnit(isEdit ? id : null)

  const [formData, setFormData] = useState(emptyUnit())
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  useEffect(() => {
    if (isEdit && unit) {
      setFormData(normalizeUnit(unit))
    }
  }, [isEdit, unit])

  const handleFieldChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    setSubmitError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateUnitForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    try {
      if (isEdit) {
        await unitService.update(formData, user)
      } else {
        await unitService.create(formData, user)
      }
      navigate(ROUTES.UNITS)
    } catch (err) {
      const data = err.response?.data
      if (Array.isArray(data)) {
        setSubmitError(data.join(', '))
      } else {
        setSubmitError(data || err.message || 'Failed to save unit')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <PageLoader message="Loading unit..." />
  if (isEdit && error) return <PageError message={error} />
  if (isEdit && unit?.IsLocked) {
    return (
      <div className="page">
        <div className="alert alert--error">
          This unit is locked and cannot be edited.
        </div>
        <Link to={ROUTES.UNITS} className="btn btn--ghost">
          Back to List
        </Link>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1>{isEdit ? 'Edit Unit' : 'Add Unit'}</h1>
        <p>
          {isEdit
            ? `Updating unit #${id} via SaveUpdateTSC_IMUnitAsync (pIsForSave: false)`
            : 'Creating unit via SaveUpdateTSC_IMUnitAsync (pIsForSave: true, UnitCode: 0)'}
        </p>
      </header>

      {submitError && <div className="alert alert--error">{submitError}</div>}

      <form onSubmit={handleSubmit} className="form-card">
        <UnitFormFields
          formData={formData}
          errors={errors}
          onChange={handleFieldChange}
        />
        <div className="form-card__actions">
          <Link to={ROUTES.UNITS} className="btn btn--ghost">
            Cancel
          </Link>
          <Button type="submit" loading={submitting}>
            {isEdit ? 'Save Unit' : 'Add Unit'}
          </Button>
        </div>
      </form>
    </div>
  )
}
