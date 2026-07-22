import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useTax } from '../../hooks/useTaxes'
import { glAccountLookupService } from '../../services/glAccountLookupService'
import { taxTypeLookupService } from '../../services/taxTypeLookupService'
import { ROUTES, taxRoutes } from '../../constants/routes'
import { TaxFormFields } from './TaxFormFields'
import { PageLoader, PageError } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatText } from '../../utils/formatters'

/**
 * Tax detail view — read-only form controls, no Save button.
 *
 * View flow:
 *   /setups/taxes/view/:id → useTax → GettSTI_TaxesByCodeAsync
 */
export default function TaxDetails() {
  const { id } = useParams()
  const { tax, loading, error } = useTax(id)
  const [glAccountOptions, setGlAccountOptions] = useState([])
  const [taxTypeOptions, setTaxTypeOptions] = useState([])

  useEffect(() => {
    glAccountLookupService.getGlAccounts().then(setGlAccountOptions).catch(() => setGlAccountOptions([]))
    taxTypeLookupService.getTaxTypes().then(setTaxTypeOptions).catch(() => setTaxTypeOptions([]))
  }, [])

  if (loading) return <PageLoader message="Loading tax..." />
  if (error) return <PageError message={error} />

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Tax Details</h1>
          <p>{formatText(tax.TaxName)}</p>
        </div>
        <div className="page__header-actions">
          <Link to={ROUTES.TAXES} className="btn btn--ghost">
            Back to List
          </Link>
          {tax.IsLocked ? (
            <span
              className="btn btn--primary btn--disabled"
              aria-disabled="true"
              title="This tax is locked and cannot be edited"
            >
              Edit Tax
            </span>
          ) : (
            <Link to={taxRoutes.edit(tax.TaxCode)}>
              <Button>Edit Tax</Button>
            </Link>
          )}
        </div>
      </header>

      <div className="form-card">
        <TaxFormFields
          formData={tax}
          errors={{}}
          onChange={() => {}}
          readOnly
          glAccountOptions={glAccountOptions}
          taxTypeOptions={taxTypeOptions}
        />
      </div>
    </div>
  )
}
