import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useShopParameter } from '../../hooks/useShopParameters'
import {
  emptyShopParameter,
  normalizeShopParameter,
  shopParameterService,
} from '../../services/shopParameterService'
import { useAuth } from '../../context/AuthContext'
import {
  getShopParameterConfigBySlug,
  shopParameterRoutes,
} from '../../constants/shopParameterTypes'
import { ShopParameterFormFields, validateShopParameterForm } from './ShopParameterFormFields'
import Button from '../../components/common/Button'
import { PageLoader, PageError } from '../../components/common/PageState'
import { getApiErrorMessage } from '../../utils/apiError'

/**
 * Generic Shop Parameter Add / Edit page.
 *
 * prmType routing:
 *   Route :paramSlug → config.prmType assigned automatically on create.
 *   User never selects prmType — it is hidden and injected before save.
 *
 * Save flow:
 *   Validate → shopParameterService.create|update → SaveUpdatetST_PrmsAsync → list page
 *
 * Edit flow:
 *   POST GettST_PrmsByCodeAsync { pPrmCode } → populate form → user edits → update
 */
export default function ShopParameterForm({ mode }) {
  const { paramSlug, id } = useParams()
  const config = getShopParameterConfigBySlug(paramSlug)
  const routes = config ? shopParameterRoutes(config.slug) : null

  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user } = useAuth()
  const { parameter, loading, error } = useShopParameter(
    isEdit ? id : null,
    config?.prmType
  )

  const [formData, setFormData] = useState(() =>
    emptyShopParameter(config?.prmType ?? '')
  )
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  useEffect(() => {
    if (!isEdit && config?.prmType) {
      setFormData(emptyShopParameter(config.prmType))
    }
  }, [isEdit, config?.prmType])

  useEffect(() => {
    if (isEdit && parameter) {
      setFormData(normalizeShopParameter(parameter))
    }
  }, [isEdit, parameter])

  const handleFieldChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    setSubmitError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    const payload = {
      ...formData,
      PrmType: config?.prmType ?? formData.PrmType,
    }

    const validationErrors = validateShopParameterForm(payload)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    try {
      if (isEdit) {
        await shopParameterService.update(payload, user)
      } else {
        await shopParameterService.create(payload, user)
      }
      if (routes?.list) navigate(routes.list)
    } catch (err) {
      const data = err.response?.data
      if (Array.isArray(data)) {
        setSubmitError(data.join(', '))
      } else {
        setSubmitError(getApiErrorMessage(err, `Failed to save ${config?.label ?? 'parameter'}`))
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (!config || !routes) {
    return (
      <div className="page">
        <PageError message="Invalid shop parameter type. Please use a valid menu link." />
      </div>
    )
  }

  if (isEdit && loading) {
    return <PageLoader message={`Loading ${config.label.toLowerCase()}...`} />
  }
  if (isEdit && error) return <PageError message={error} />
  if (isEdit && parameter?.IsLocked) {
    return (
      <div className="page">
        <div className="alert alert--error">
          This {config.label.toLowerCase()} is locked and cannot be edited.
        </div>
        <Link to={routes.list} className="btn btn--ghost">
          Back to List
        </Link>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1>
          {isEdit ? `Edit ${config.label}` : `Add ${config.label}`}
        </h1>
        <p>
          {isEdit
            ? `Updating ${config.label.toLowerCase()} #${id} via SaveUpdatetST_PrmsAsync (prmType: ${config.prmType})`
            : `Creating ${config.label.toLowerCase()} via SaveUpdatetST_PrmsAsync (prmType: ${config.prmType}, PrmCode: 0)`}
        </p>
      </header>

      {submitError && <div className="alert alert--error">{submitError}</div>}

      <form onSubmit={handleSubmit} className="form-card">
        <ShopParameterFormFields
          formData={formData}
          errors={errors}
          onChange={handleFieldChange}
        />
        <div className="form-card__actions">
          <Link to={routes.list} className="btn btn--ghost">
            Cancel
          </Link>
          <Button type="submit" loading={submitting}>
            {isEdit ? `Save ${config.label}` : `Add ${config.label}`}
          </Button>
        </div>
      </form>
    </div>
  )
}
