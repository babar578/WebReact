import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useImcl3 } from '../../hooks/useImcl3'
import { useImcl1List } from '../../hooks/useImcl1'
import { useImcl2List } from '../../hooks/useImcl2'
import { emptyImcl3, imcl3Service, normalizeImcl3 } from '../../services/imcl3Service'
import { groupLookupService } from '../../services/groupLookupService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import { Imcl3FormFields, validateImcl3Form } from './Imcl3FormFields'
import Button from '../../components/common/Button'
import { PageLoader, PageError } from '../../components/common/PageState'

export default function Imcl3Form({ mode }) {
  const { id } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user } = useAuth()
  const { row, loading, error } = useImcl3(isEdit ? id : null)
  const { rows: imcl1Options } = useImcl1List()
  const { rows: imcl2Options } = useImcl2List()

  const [formData, setFormData] = useState(emptyImcl3())
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [groupOptions, setGroupOptions] = useState([])
  const [groupsLoading, setGroupsLoading] = useState(true)

  useEffect(() => {
    if (isEdit && row) setFormData(normalizeImcl3(row))
  }, [isEdit, row])

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setGroupsLoading(true)
      try {
        const options = await groupLookupService.getGroupOptions()
        if (!cancelled) setGroupOptions(options)
      } catch {
        if (!cancelled) setGroupOptions([])
      } finally {
        if (!cancelled) setGroupsLoading(false)
      }
    }
    load()
    return () => { cancelled = true }
  }, [])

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
    const validationErrors = validateImcl3Form(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }
    setSubmitting(true)
    setSubmitError(null)
    try {
      await imcl3Service.save(formData, { isForSave: !isEdit, auditUser: user })
      navigate(ROUTES.IMCL3)
    } catch (err) {
      const data = err.response?.data
      setSubmitError(Array.isArray(data) ? data.join(', ') : data || err.message || 'Failed to save')
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <PageLoader message="Loading Item Level 3..." />
  if (isEdit && error) return <PageError message={error} />
  if (isEdit && row?.IsLocked) {
    return (
      <div className="page">
        <div className="alert alert--error">This record is locked and cannot be edited.</div>
        <Link to={ROUTES.IMCL3} className="btn btn--ghost">Back to List</Link>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1>{isEdit ? 'Edit Item - Level 3' : 'Add Item - Level 3'}</h1>
      </header>
      {submitError && <div className="alert alert--error">{submitError}</div>}
      <form onSubmit={handleSubmit} className="form-card">
        <Imcl3FormFields
          formData={formData}
          errors={errors}
          onChange={handleFieldChange}
          isEdit={isEdit}
          imcl1Options={imcl1Options}
          imcl2Options={imcl2Options}
          groupOptions={groupOptions}
          groupsLoading={groupsLoading}
          lockParents={isEdit}
        />
        <div className="form-card__actions">
          <Link to={ROUTES.IMCL3} className="btn btn--ghost">Cancel</Link>
          <Button type="submit" loading={submitting}>{isEdit ? 'Save' : 'Add'}</Button>
        </div>
      </form>
    </div>
  )
}
