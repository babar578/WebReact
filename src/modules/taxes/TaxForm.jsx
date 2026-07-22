import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useTax } from '../../hooks/useTaxes'
import { emptyTax, normalizeTax, taxService } from '../../services/taxService'
import { glAccountLookupService } from '../../services/glAccountLookupService'
import { taxTypeLookupService } from '../../services/taxTypeLookupService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import { TaxFormFields, validateTaxForm } from './TaxFormFields'
import Button from '../../components/common/Button'
import { PageLoader, PageError } from '../../components/common/PageState'

/**
 * Tax Add / Edit page.
 *
 * Routing:
 *   /setups/taxes/new       → create (taxCode = 0)
 *   /setups/taxes/edit/:id  → edit (loads GettSTI_TaxesByCodeAsync)
 *
 * Lookups: glAccountLookupService + taxTypeLookupService on mount.
 * Save: validate → taxService.create|update → SaveUpdatetSTI_TaxesAsync
 */
export default function TaxForm({ mode }) {
  const { id } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user } = useAuth()
  const { tax, loading, error } = useTax(isEdit ? id : null)

  const [formData, setFormData] = useState(emptyTax())
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)
  const [glAccountOptions, setGlAccountOptions] = useState([])
  const [glAccountsLoading, setGlAccountsLoading] = useState(true)
  const [taxTypeOptions, setTaxTypeOptions] = useState([])
  const [taxTypesLoading, setTaxTypesLoading] = useState(true)

  useEffect(() => {
    if (isEdit && tax) {
      setFormData(normalizeTax(tax))
    }
  }, [isEdit, tax])

  useEffect(() => {
    let cancelled = false

    const loadLookups = async () => {
      setGlAccountsLoading(true)
      setTaxTypesLoading(true)
      try {
        const [glAccounts, taxTypes] = await Promise.all([
          glAccountLookupService.getGlAccounts(),
          taxTypeLookupService.getTaxTypes(),
        ])
        if (!cancelled) {
          setGlAccountOptions(glAccounts)
          setTaxTypeOptions(taxTypes)
        }
      } catch {
        if (!cancelled) {
          setGlAccountOptions([])
          setTaxTypeOptions([])
        }
      } finally {
        if (!cancelled) {
          setGlAccountsLoading(false)
          setTaxTypesLoading(false)
        }
      }
    }

    loadLookups()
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
    const validationErrors = validateTaxForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    try {
      if (isEdit) {
        await taxService.update(formData, user)
      } else {
        await taxService.create(formData, user)
      }
      navigate(ROUTES.TAXES)
    } catch (err) {
      const data = err.response?.data
      if (Array.isArray(data)) {
        setSubmitError(data.join(', '))
      } else {
        setSubmitError(data || err.message || 'Failed to save tax')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <PageLoader message="Loading tax..." />
  if (isEdit && error) return <PageError message={error} />
  if (isEdit && tax?.IsLocked) {
    return (
      <div className="page">
        <div className="alert alert--error">
          This tax is locked and cannot be edited.
        </div>
        <Link to={ROUTES.TAXES} className="btn btn--ghost">
          Back to List
        </Link>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1>{isEdit ? 'Edit Tax' : 'Add Tax'}</h1>
        <p>
          {isEdit
            ? `Updating tax #${id} via SaveUpdatetSTI_TaxesAsync (pIsForSave: false)`
            : 'Creating tax via SaveUpdatetSTI_TaxesAsync (pIsForSave: true, TaxCode: 0)'}
        </p>
      </header>

      {submitError && <div className="alert alert--error">{submitError}</div>}

      <form onSubmit={handleSubmit} className="form-card">
        <TaxFormFields
          formData={formData}
          errors={errors}
          onChange={handleFieldChange}
          glAccountOptions={glAccountOptions}
          glAccountsLoading={glAccountsLoading}
          taxTypeOptions={taxTypeOptions}
          taxTypesLoading={taxTypesLoading}
        />
        <div className="form-card__actions">
          <Link to={ROUTES.TAXES} className="btn btn--ghost">
            Cancel
          </Link>
          <Button type="submit" loading={submitting}>
            {isEdit ? 'Save Tax' : 'Add Tax'}
          </Button>
        </div>
      </form>
    </div>
  )
}
