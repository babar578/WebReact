import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useImcl1 } from '../../hooks/useImcl1'
import { emptyImcl1, imcl1Service, normalizeImcl1 } from '../../services/imcl1Service'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import { Imcl1FormFields, validateImcl1Form } from './Imcl1FormFields'
import Button from '../../components/common/Button'
import { PageLoader, PageError } from '../../components/common/PageState'

/** IMCL1 Add / Edit — route fallback when not using list popup (primary UX is Imcl1List FormModal). */
export default function Imcl1Form({ mode }) {
  const { id } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user } = useAuth()
  const { row, loading, error } = useImcl1(isEdit ? id : null)

  const [formData, setFormData] = useState(emptyImcl1())
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  useEffect(() => {
    if (isEdit && row) setFormData(normalizeImcl1(row))
  }, [isEdit, row])

  const handleFieldChange = (name, value) => {
    if (typeof name === 'object') {
      setFormData((prev) => ({ ...prev, ...name }))
      setErrors((prev) => {
        const next = { ...prev }
        Object.keys(name).forEach((k) => { next[k] = undefined })
        return next
      })
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }))
      setErrors((prev) => ({ ...prev, [name]: undefined }))
    }
    setSubmitError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateImcl1Form(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }
    setSubmitting(true)
    setSubmitError(null)
    try {
      await imcl1Service.save(formData, { isForSave: !isEdit, auditUser: user })
      navigate(ROUTES.IMCL1)
    } catch (err) {
      const data = err.response?.data
      setSubmitError(Array.isArray(data) ? data.join(', ') : data || err.message || 'Failed to save')
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <PageLoader message="Loading Item Level 1..." />
  if (isEdit && error) return <PageError message={error} />
  if (isEdit && row?.IsLocked) {
    return (
      <div className="page">
        <div className="alert alert--error">This record is locked and cannot be edited.</div>
        <Link to={ROUTES.IMCL1} className="btn btn--ghost">Back to List</Link>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1>{isEdit ? 'Edit Item - Level 1' : 'Add Item - Level 1'}</h1>
      </header>
      {submitError && <div className="alert alert--error">{submitError}</div>}
      <form onSubmit={handleSubmit} className="form-card">
        <Imcl1FormFields formData={formData} errors={errors} onChange={handleFieldChange} isEdit={isEdit} />
        <div className="form-card__actions">
          <Link to={ROUTES.IMCL1} className="btn btn--ghost">Cancel</Link>
          <Button type="submit" loading={submitting}>{isEdit ? 'Save' : 'Add'}</Button>
        </div>
      </form>
    </div>
  )
}
