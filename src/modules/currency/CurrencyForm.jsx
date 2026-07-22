import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useCurrency } from '../../hooks/useCurrencies'
import { emptyCurrency, normalizeCurrency, currencyService } from '../../services/currencyService'
import { useAuth } from '../../context/AuthContext'
import { ROUTES } from '../../constants/routes'
import { CurrencyFormFields, validateCurrencyForm } from './CurrencyFormFields'
import Button from '../../components/common/Button'
import { PageLoader, PageError } from '../../components/common/PageState'

/**
 * Currency Add / Edit page.
 *
 * Routing flow:
 *   /setups/currency/new        → mode="create", curCode = 0
 *   /setups/currency/edit/:id   → mode="edit", loads GettST_CurByCodeAsync
 *
 * Save flow:
 *   Validate → currencyService.create|update → SaveUpdatetST_CurAsync → list page
 *
 * Edit flow:
 *   POST GettST_CurByCodeAsync { pCurCode } → populate form → user edits → update
 */
export default function CurrencyForm({ mode }) {
  const { id } = useParams()
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user } = useAuth()
  const { currency, loading, error } = useCurrency(isEdit ? id : null)

  const [formData, setFormData] = useState(emptyCurrency())
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState(null)

  useEffect(() => {
    if (isEdit && currency) {
      setFormData(normalizeCurrency(currency))
    }
  }, [isEdit, currency])

  const handleFieldChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }))
    setErrors((prev) => ({ ...prev, [name]: undefined }))
    setSubmitError(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    const validationErrors = validateCurrencyForm(formData)
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      setSubmitError('Validation errors')
      return
    }

    setSubmitting(true)
    setSubmitError(null)

    try {
      if (isEdit) {
        await currencyService.update(formData, user)
      } else {
        await currencyService.create(formData, user)
      }
      navigate(ROUTES.CURRENCIES)
    } catch (err) {
      const data = err.response?.data
      if (Array.isArray(data)) {
        setSubmitError(data.join(', '))
      } else {
        setSubmitError(data || err.message || 'Failed to save currency')
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (isEdit && loading) return <PageLoader message="Loading currency..." />
  if (isEdit && error) return <PageError message={error} />
  if (isEdit && currency?.IsLocked) {
    return (
      <div className="page">
        <div className="alert alert--error">
          This currency is locked and cannot be edited.
        </div>
        <Link to={ROUTES.CURRENCIES} className="btn btn--ghost">
          Back to List
        </Link>
      </div>
    )
  }

  return (
    <div className="page">
      <header className="page__header">
        <h1>{isEdit ? 'Edit Currency' : 'Add Currency'}</h1>
        <p>
          {isEdit
            ? `Updating currency #${id} via SaveUpdatetST_CurAsync (pIsForSave: false)`
            : 'Creating currency via SaveUpdatetST_CurAsync (pIsForSave: true, CurCode: 0)'}
        </p>
      </header>

      {submitError && <div className="alert alert--error">{submitError}</div>}

      <form onSubmit={handleSubmit} className="form-card">
        <CurrencyFormFields
          formData={formData}
          errors={errors}
          onChange={handleFieldChange}
        />
        <div className="form-card__actions">
          <Link to={ROUTES.CURRENCIES} className="btn btn--ghost">
            Cancel
          </Link>
          <Button type="submit" loading={submitting}>
            {isEdit ? 'Save Currency' : 'Add Currency'}
          </Button>
        </div>
      </form>
    </div>
  )
}
