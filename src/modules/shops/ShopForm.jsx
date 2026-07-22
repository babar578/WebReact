import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useShop } from '../../hooks/useShops'
import { emptyShop, normalizeShop, shopService } from '../../services/shopService'
import { glAccountLookupService } from '../../services/glAccountLookupService'
import { shopLookupService } from '../../services/shopLookupService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import { ShopFormFields, validateShopForm } from './ShopFormFields'
import Button from '../../components/common/Button'
import { PageLoader, PageError } from '../../components/common/PageState'

/**
 * Shop Add / Edit page.
 *
 * Routing:
 *   /setups/shops/new       → create (shopCode = 0)
 *   /setups/shops/edit/:id  → edit (loads GettST_ShopsByCodeAsync)
 *
 * Lookups: glAccountLookupService + shopLookupService on mount.
 * Save: validate → shopService.create|update → SaveUpdatetST_ShopsAsync
 */
export default function ShopForm({ mode }) {
  const { id } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user } = useAuth()
  const { shop, loading, error } = useShop(isEdit ? id : null)

  const [formData, setFormData] = useState(emptyShop())
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [glAccountOptions, setGlAccountOptions] = useState([])
  const [glAccountsLoading, setGlAccountsLoading] = useState(true)
  const [parentShopOptions, setParentShopOptions] = useState([])
  const [parentShopsLoading, setParentShopsLoading] = useState(true)

  useEffect(() => {
    if (isEdit && shop) {
      setFormData(normalizeShop(shop))
    }
  }, [isEdit, shop])

  useEffect(() => {
    let cancelled = false

    const loadLookups = async () => {
      setGlAccountsLoading(true)
      setParentShopsLoading(true)
      try {
        const [glAccounts, parentShops] = await Promise.all([
          glAccountLookupService.getGlAccounts(),
          shopLookupService.getParentShopOptions({
            excludeShopCode: isEdit ? id : undefined,
          }),
        ])
        if (!cancelled) {
          setGlAccountOptions(glAccounts)
          setParentShopOptions(parentShops)
        }
      } catch {
        if (!cancelled) {
          setGlAccountOptions([])
          setParentShopOptions([])
        }
      } finally {
        if (!cancelled) {
          setGlAccountsLoading(false)
          setParentShopsLoading(false)
        }
      }
    }

    loadLookups()
    return () => {
      cancelled = true
    }
  }, [isEdit, id])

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
    const validationErrors = validateShopForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    try {
      if (isEdit) {
        await shopService.update(formData, user)
      } else {
        await shopService.create(formData, user)
      }
      navigate(ROUTES.SHOPS)
    } catch (err) {
      const data = err.response?.data
      if (Array.isArray(data)) {
        setSubmitError(data.join(', '))
      } else {
        setSubmitError(data || err.message || 'Failed to save shop')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <PageLoader message="Loading shop..." />
  if (isEdit && error) return <PageError message={error} />
  if (isEdit && shop?.IsLocked) {
    return (
      <div className="page">
        <div className="alert alert--error">
          This shop is locked and cannot be edited.
        </div>
        <Link to={ROUTES.SHOPS} className="btn btn--ghost">
          Back to List
        </Link>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1>{isEdit ? 'Edit Shop' : 'Add Shop'}</h1>
        <p>
          {isEdit
            ? `Updating shop #${id} via SaveUpdatetST_ShopsAsync (pIsForSave: false)`
            : 'Creating shop via SaveUpdatetST_ShopsAsync (pIsForSave: true, ShopCode: 0)'}
        </p>
      </header>

      {submitError && <div className="alert alert--error">{submitError}</div>}

      <form onSubmit={handleSubmit} className="form-card">
        <ShopFormFields
          formData={formData}
          errors={errors}
          onChange={handleFieldChange}
          glAccountOptions={glAccountOptions}
          glAccountsLoading={glAccountsLoading}
          parentShopOptions={parentShopOptions}
          parentShopsLoading={parentShopsLoading}
        />
        <div className="form-card__actions">
          <Link to={ROUTES.SHOPS} className="btn btn--ghost">
            Cancel
          </Link>
          <Button type="submit" loading={submitting}>
            {isEdit ? 'Save Shop' : 'Add Shop'}
          </Button>
        </div>
      </form>
    </div>
  )
}
