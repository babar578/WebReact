import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useDepartment } from '../../hooks/useDepartments'
import {
  emptyDepartment,
  normalizeDepartment,
  departmentService,
} from '../../services/departmentService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import { DepartmentFormFields, validateDepartmentForm } from './DepartmentFormFields'
import Button from '../../components/common/Button'
import { PageLoader, PageError } from '../../components/common/PageState'

/**
 * Department Add / Edit page.
 *
 * Routing:
 *   /setups/departments/new       → create (deptCode = 0)
 *   /setups/departments/edit/:id  → edit (loads GettST_DeptByCodeAsync)
 *
 * Form state: local formData/errors/submitting — same pattern as CurrencyForm.
 * Save: validate → departmentService.create|update → SaveUpdatetST_DeptAsync
 */
export default function DepartmentForm({ mode }) {
  const { id } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user } = useAuth()
  const { department, loading, error } = useDepartment(isEdit ? id : null)

  const [formData, setFormData] = useState(emptyDepartment())
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  useEffect(() => {
    if (isEdit && department) {
      setFormData(normalizeDepartment(department))
    }
  }, [isEdit, department])

  const handleFieldChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    setSubmitError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateDepartmentForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    try {
      if (isEdit) {
        await departmentService.update(formData, user)
      } else {
        await departmentService.create(formData, user)
      }
      navigate(ROUTES.DEPARTMENTS)
    } catch (err) {
      const data = err.response?.data
      if (Array.isArray(data)) {
        setSubmitError(data.join(', '))
      } else {
        setSubmitError(data || err.message || 'Failed to save department')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <PageLoader message="Loading department..." />
  if (isEdit && error) return <PageError message={error} />
  if (isEdit && department?.IsLocked) {
    return (
      <div className="page">
        <div className="alert alert--error">
          This department is locked and cannot be edited.
        </div>
        <Link to={ROUTES.DEPARTMENTS} className="btn btn--ghost">
          Back to List
        </Link>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1>{isEdit ? 'Edit Department' : 'Add Department'}</h1>
        <p>
          {isEdit
            ? `Updating department #${id} via SaveUpdatetST_DeptAsync (pIsForSave: false)`
            : 'Creating department via SaveUpdatetST_DeptAsync (pIsForSave: true, DeptCode: 0)'}
        </p>
      </header>

      {submitError && <div className="alert alert--error">{submitError}</div>}

      <form onSubmit={handleSubmit} className="form-card">
        <DepartmentFormFields
          formData={formData}
          errors={errors}
          onChange={handleFieldChange}
        />
        <div className="form-card__actions">
          <Link to={ROUTES.DEPARTMENTS} className="btn btn--ghost">
            Cancel
          </Link>
          <Button type="submit" loading={submitting}>
            {isEdit ? 'Save Department' : 'Add Department'}
          </Button>
        </div>
      </form>
    </div>
  )
}
