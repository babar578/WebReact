import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useGroup } from '../../hooks/useGroups'
import { emptyGroup, normalizeGroup, groupService } from '../../services/groupService'
import { glAccountLookupService } from '../../services/glAccountLookupService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import { GroupFormFields, validateGroupForm } from './GroupFormFields'
import Button from '../../components/common/Button'
import { PageLoader, PageError } from '../../components/common/PageState'

/**
 * Group Add / Edit page.
 *
 * Routing:
 *   /setups/groups/new       → create (groupCode = 0)
 *   /setups/groups/edit/:id  → edit (loads GettSC_IMGroupByCodeAsync)
 *
 * GL lookups: glAccountLookupService.getGlAccounts() on mount.
 * Save: validate → groupService.create|update → SaveUpdatetSC_IMGroupAsync
 */
export default function GroupForm({ mode }) {
  const { id } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user } = useAuth()
  const { group, loading, error } = useGroup(isEdit ? id : null)

  const [formData, setFormData] = useState(emptyGroup())
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [glAccountOptions, setGlAccountOptions] = useState([])
  const [glAccountsLoading, setGlAccountsLoading] = useState(true)

  useEffect(() => {
    if (isEdit && group) {
      setFormData(normalizeGroup(group))
    }
  }, [isEdit, group])

  useEffect(() => {
    let cancelled = false

    const loadGlAccounts = async () => {
      setGlAccountsLoading(true)
      try {
        const options = await glAccountLookupService.getGlAccounts()
        if (!cancelled) setGlAccountOptions(options)
      } catch {
        if (!cancelled) setGlAccountOptions([])
      } finally {
        if (!cancelled) setGlAccountsLoading(false)
      }
    }

    loadGlAccounts()
    return () => {
      cancelled = true
    }
  }, [])

  const handleFieldChange = (nameOrPatch, value) => {
    if (typeof nameOrPatch === 'object' && nameOrPatch !== null) {
      setFormData((prev) => ({ ...prev, ...nameOrPatch }))
      setErrors((prev) => {
        const next = { ...prev }
        Object.keys(nameOrPatch).forEach((k) => {
          next[k] = undefined
        })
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
    const validationErrors = validateGroupForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    try {
      if (isEdit) {
        await groupService.update(formData, user)
      } else {
        await groupService.create(formData, user)
      }
      navigate(ROUTES.GROUPS)
    } catch (err) {
      const data = err.response?.data
      if (Array.isArray(data)) {
        setSubmitError(data.join(', '))
      } else {
        setSubmitError(data || err.message || 'Failed to save group')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <PageLoader message="Loading group..." />
  if (isEdit && error) return <PageError message={error} />
  if (isEdit && group?.IsLocked) {
    return (
      <div className="page">
        <div className="alert alert--error">
          This group is locked and cannot be edited.
        </div>
        <Link to={ROUTES.GROUPS} className="btn btn--ghost">
          Back to List
        </Link>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1>{isEdit ? 'Edit Group' : 'Add Group'}</h1>
        <p>
          {isEdit
            ? `Updating group #${id} via SaveUpdatetSC_IMGroupAsync (pIsForSave: false)`
            : 'Creating group via SaveUpdatetSC_IMGroupAsync (pIsForSave: true, GroupCode: 0)'}
        </p>
      </header>

      {submitError && <div className="alert alert--error">{submitError}</div>}

      <form onSubmit={handleSubmit} className="form-card">
        <GroupFormFields
          formData={formData}
          errors={errors}
          onChange={handleFieldChange}
          glAccountOptions={glAccountOptions}
          glAccountsLoading={glAccountsLoading}
        />
        <div className="form-card__actions">
          <Link to={ROUTES.GROUPS} className="btn btn--ghost">
            Cancel
          </Link>
          <Button type="submit" loading={submitting}>
            {isEdit ? 'Save Group' : 'Add Group'}
          </Button>
        </div>
      </form>
    </div>
  )
}
