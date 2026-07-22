import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useGrade } from '../../hooks/useGrades'
import { emptyGrade, normalizeGrade, gradeService } from '../../services/gradeService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import { GradeFormFields, validateGradeForm } from './GradeFormFields'
import Button from '../../components/common/Button'
import { PageLoader, PageError } from '../../components/common/PageState'

/**
 * Grade Add / Edit page.
 *
 * Routing:
 *   /setups/grades/new       → create (gradeCode = 0)
 *   /setups/grades/edit/:id  → edit (loads GettSTI_IMGradeByCodeAsync)
 *
 * Save: validate → gradeService.create|update → SaveUpdatetSTI_IMGradesAsync
 */
export default function GradeForm({ mode }) {
  const { id } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user } = useAuth()
  const { grade, loading, error } = useGrade(isEdit ? id : null)

  const [formData, setFormData] = useState(emptyGrade())
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  useEffect(() => {
    if (isEdit && grade) {
      setFormData(normalizeGrade(grade))
    }
  }, [isEdit, grade])

  const handleFieldChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    setSubmitError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateGradeForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    try {
      if (isEdit) {
        await gradeService.update(formData, user)
      } else {
        await gradeService.create(formData, user)
      }
      navigate(ROUTES.GRADES)
    } catch (err) {
      const data = err.response?.data
      if (Array.isArray(data)) {
        setSubmitError(data.join(', '))
      } else {
        setSubmitError(data || err.message || 'Failed to save grade')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <PageLoader message="Loading grade..." />
  if (isEdit && error) return <PageError message={error} />
  if (isEdit && grade?.IsLocked) {
    return (
      <div className="page">
        <div className="alert alert--error">
          This grade is locked and cannot be edited.
        </div>
        <Link to={ROUTES.GRADES} className="btn btn--ghost">
          Back to List
        </Link>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1>{isEdit ? 'Edit Grade' : 'Add Grade'}</h1>
        <p>
          {isEdit
            ? `Updating grade #${id} via SaveUpdatetSTI_IMGradesAsync (pIsForSave: false)`
            : 'Creating grade via SaveUpdatetSTI_IMGradesAsync (pIsForSave: true, GradeCode: 0)'}
        </p>
      </header>

      {submitError && <div className="alert alert--error">{submitError}</div>}

      <form onSubmit={handleSubmit} className="form-card">
        <GradeFormFields
          formData={formData}
          errors={errors}
          onChange={handleFieldChange}
        />
        <div className="form-card__actions">
          <Link to={ROUTES.GRADES} className="btn btn--ghost">
            Cancel
          </Link>
          <Button type="submit" loading={submitting}>
            {isEdit ? 'Save Grade' : 'Add Grade'}
          </Button>
        </div>
      </form>
    </div>
  )
}
