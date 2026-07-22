import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useImcl2 } from '../../hooks/useImcl2'
import { useImcl1List } from '../../hooks/useImcl1'
import { emptyImcl2, imcl2Service, normalizeImcl2 } from '../../services/imcl2Service'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import { Imcl2FormFields, validateImcl2Form } from './Imcl2FormFields'
import Button from '../../components/common/Button'
import { PageLoader, PageError } from '../../components/common/PageState'

export default function Imcl2Form({ mode }) {
  const { id } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user } = useAuth()
  const { row, loading, error } = useImcl2(isEdit ? id : null)
  const { rows: imcl1Options, loading: parentsLoading } = useImcl1List()

  const [formData, setFormData] = useState(emptyImcl2())
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  useEffect(() => {
    if (isEdit && row) setFormData(normalizeImcl2(row))
  }, [isEdit, row])

  const handleFieldChange = (nameOrPatch, value) => {
    if (typeof nameOrPatch === 'object') {
      setFormData((prev) => ({ ...prev, ...nameOrPatch }))
      setErrors((prev) => {
        const next = { ...prev }
        Object.keys(nameOrPatch).forEach((k) => { next[k] = undefined })
        return next
      })
    } else {
      setFormData((prev) => ({ ...prev, [nameOrPatch]: value }))
      setErrors((prev) => ({ ...prev, [nameOrPatch]: undefined }))
    }
    setSubmitError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateImcl2Form(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }
    setSubmitting(true)
    setSubmitError(null)
    try {
      await imcl2Service.save(formData, { isForSave: !isEdit, auditUser: user })
      navigate(ROUTES.IMCL2)
    } catch (err) {
      const data = err.response?.data
      setSubmitError(Array.isArray(data) ? data.join(', ') : data || err.message || 'Failed to save')
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <PageLoader message="Loading Item Level 2..." />
  if (isEdit && error) return <PageError message={error} />
  if (isEdit && row?.IsLocked) {
    return (
      <div className="page">
        <div className="alert alert--error">This record is locked and cannot be edited.</div>
        <Link to={ROUTES.IMCL2} className="btn btn--ghost">Back to List</Link>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1>{isEdit ? 'Edit Item - Level 2' : 'Add Item - Level 2'}</h1>
      </header>
      {submitError && <div className="alert alert--error">{submitError}</div>}
      <form onSubmit={handleSubmit} className="form-card">
        <Imcl2FormFields
          formData={formData}
          errors={errors}
          onChange={handleFieldChange}
          isEdit={isEdit}
          imcl1Options={imcl1Options}
          lockParents={isEdit}
        />
        <div className="form-card__actions">
          <Link to={ROUTES.IMCL2} className="btn btn--ghost">Cancel</Link>
          <Button type="submit" loading={submitting || parentsLoading}>{isEdit ? 'Save' : 'Add'}</Button>
        </div>
      </form>
    </div>
  )
}
