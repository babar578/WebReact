import { Link, useParams } from 'react-router-dom'
import { useType } from '../../hooks/useTypes'
import { ROUTES, typeRoutes } from '../../constants/routes'
import { TypeFormFields } from './TypeFormFields'
import { PageLoader, PageError } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatText } from '../../utils/formatters'

/**
 * Type detail view — read-only form controls, no Save button.
 *
 * View flow:
 *   /setups/types/view/:id → useType → GettSC_IMTypeByCodeAsync
 */
export default function TypeDetails() {
  const { id } = useParams()
  const { type, loading, error } = useType(id)

  if (loading) return <PageLoader message="Loading type..." />
  if (error) return <PageError message={error} />

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Type Details</h1>
          <p>{formatText(type.TypeName)}</p>
        </div>
        <div className="page__header-actions">
          <Link to={ROUTES.TYPES} className="btn btn--ghost">
            Back to List
          </Link>
          {type.IsLocked ? (
            <span
              className="btn btn--primary btn--disabled"
              aria-disabled="true"
              title="This type is locked and cannot be edited"
            >
              Edit Type
            </span>
          ) : (
            <Link to={typeRoutes.edit(type.TypeCode)}>
              <Button>Edit Type</Button>
            </Link>
          )}
        </div>
      </header>

      <div className="form-card">
        <TypeFormFields
          formData={type}
          errors={{}}
          onChange={() => {}}
          readOnly
        />
      </div>
    </div>
  )
}
