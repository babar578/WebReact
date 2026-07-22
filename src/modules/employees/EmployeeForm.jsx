import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useEmployee } from '../../hooks/useEmployees'
import { emptyEmployee, normalizeEmployee, employeeService } from '../../services/employeeService'
import { lookupService } from '../../services/lookupService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import { EmployeeFormFields, validateEmployeeForm } from './EmployeeFormFields'
import Button from '../../components/common/Button'
import { PageLoader, PageError } from '../../components/common/PageState'

/**
 * Employee Add / Edit page.
 *
 * Routing:
 *   /setups/employees/new       → create (empCode = 0, code field disabled)
 *   /setups/employees/edit/:id  → edit (loads GettST_EmpByCodeAsync)
 *
 * Department dropdown: lookupService.getActiveDepartments() on mount.
 * Save: validate → employeeService.create|update → SaveUpdatetST_EmpAsync
 */
export default function EmployeeForm({ mode }) {
  const { id } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user } = useAuth()
  const { employee, loading, error } = useEmployee(isEdit ? id : null)

  const [formData, setFormData] = useState(emptyEmployee())
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [departments, setDepartments] = useState([])
  const [deptLoading, setDeptLoading] = useState(true)

  useEffect(() => {
    let cancelled = false
    const loadDepartments = async () => {
      setDeptLoading(true)
      try {
        const data = await lookupService.getActiveDepartments()
        if (!cancelled) setDepartments(data)
      } catch {
        if (!cancelled) setDepartments([])
      } finally {
        if (!cancelled) setDeptLoading(false)
      }
    }
    loadDepartments()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (isEdit && employee) {
      setFormData(normalizeEmployee(employee))
    }
  }, [isEdit, employee])

  const handleFieldChange = (name, value) => {
    if (typeof name === 'object' && name !== null) {
      setFormData((prev) => ({ ...prev, ...name }))
      setErrors((prev) => {
        const next = { ...prev }
        Object.keys(name).forEach((key) => {
          next[key] = undefined
        })
        return next
      })
      setSubmitError(null)
      return
    }
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    setSubmitError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateEmployeeForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    try {
      if (isEdit) {
        await employeeService.update(formData, user)
      } else {
        await employeeService.create(formData, user)
      }
      navigate(ROUTES.EMPLOYEES)
    } catch (err) {
      const data = err.response?.data
      if (Array.isArray(data)) {
        setSubmitError(data.join(', '))
      } else {
        setSubmitError(data || err.message || 'Failed to save employee')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <PageLoader message="Loading employee..." />
  if (isEdit && error) return <PageError message={error} />
  if (isEdit && employee?.IsLocked) {
    return (
      <div className="page">
        <div className="alert alert--error">
          This employee is locked and cannot be edited.
        </div>
        <Link to={ROUTES.EMPLOYEES} className="btn btn--ghost">
          Back to List
        </Link>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1>{isEdit ? 'Edit Employee' : 'Add Employee'}</h1>
        <p>
          {isEdit
            ? `Updating employee #${id} via SaveUpdatetST_EmpAsync (pIsForSave: false)`
            : 'Creating employee via SaveUpdatetST_EmpAsync (pIsForSave: true, EmpCode: 0)'}
        </p>
      </header>

      {submitError && <div className="alert alert--error">{submitError}</div>}
      {deptLoading && <div className="alert alert--info">Loading departments...</div>}

      <form onSubmit={handleSubmit} className="form-card">
        <EmployeeFormFields
          formData={formData}
          errors={errors}
          onChange={handleFieldChange}
          departmentOptions={departments}
        />
        <div className="form-card__actions">
          <Link to={ROUTES.EMPLOYEES} className="btn btn--ghost">
            Cancel
          </Link>
          <Button type="submit" loading={submitting} disabled={deptLoading}>
            {isEdit ? 'Save Employee' : 'Add Employee'}
          </Button>
        </div>
      </form>
    </div>
  )
}
