import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useUser } from '../../hooks/useUsers'
import { emptyUser, normalizeUser, userService } from '../../services/userService'
import { ROUTES, userRoutes } from '../../constants/routes'
import UserForm, { validateUserForm } from '../../components/users/UserForm'
import Button from '../../components/common/Button'
import { PageLoader, PageError } from '../../components/common/PageState'

/**
 * Create / Edit user — POST /api/tSC_U/SaveUpdateTSC_UAsync
 * pIsForSave: true = insert, false = update
 */
export default function UserFormPage({ mode }) {
  const { username } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user, loading, error } = useUser(isEdit ? username : null)

  const [formData, setFormData] = useState(emptyUser())
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  // Populate form when editing an existing user
  useEffect(() => {
    if (isEdit && user) {
      setFormData({
        ...normalizeUser(user),
        UPwd: '', // Don't show encrypted password from API
      })
    }
  }, [isEdit, user])

  const handleFieldChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'UTypeCode' ? Number(value) : value,
    }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateUserForm(formData, isEdit)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    try {
      const payload = {
        ...formData,
        UTypeCode: Number(formData.UTypeCode),
      }

      // On edit, if password left blank, keep existing encrypted password from API
      if (isEdit && !payload.UPwd && user) {
        payload.UPwd = user.UPwd || ''
      }

      if (isEdit) {
        await userService.update(payload)
      } else {
        await userService.create(payload)
      }

      navigate(ROUTES.USERS)
    } catch (err) {
      const data = err.response?.data
      if (Array.isArray(data)) {
        setSubmitError(data.join(', '))
      } else {
        setSubmitError(data || err.message || 'Save failed')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <PageLoader />
  if (isEdit && error) return <PageError message={error} />

  return (
    <div className="page">
      <header className="page__header">
        <h1>{isEdit ? 'Edit User' : 'Add User'}</h1>
        <p>
          {isEdit
            ? `Updating user via SaveUpdateTSC_UAsync (pIsForSave: false)`
            : `Creating user via SaveUpdateTSC_UAsync (pIsForSave: true)`}
        </p>
      </header>

      {submitError && <div className="alert alert--error">{submitError}</div>}

      <form onSubmit={handleSubmit} className="form-card">
        <UserForm
          formData={formData}
          errors={errors}
          onChange={handleFieldChange}
          isEdit={isEdit}
        />
        <div className="form-card__actions">
          <Link to={ROUTES.USERS} className="btn btn--ghost">
            Cancel
          </Link>
          <Button type="submit" loading={submitting}>
            {isEdit ? 'Update User' : 'Create User'}
          </Button>
        </div>
      </form>
    </div>
  )
}
