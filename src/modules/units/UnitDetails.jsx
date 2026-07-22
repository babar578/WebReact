import { Link, useParams } from 'react-router-dom'
import { useUnit } from '../../hooks/useUnits'
import { ROUTES, unitRoutes } from '../../constants/routes'
import { UnitFormFields } from './UnitFormFields'
import { PageLoader, PageError } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatText } from '../../utils/formatters'

/**
 * Unit detail view — read-only form controls, no Save button.
 *
 * View flow:
 *   /setups/units/view/:id → useUnit → GettSC_IMUnitByCodeAsync
 */
export default function UnitDetails() {
  const { id } = useParams()
  const { unit, loading, error } = useUnit(id)

  if (loading) return <PageLoader message="Loading unit..." />
  if (error) return <PageError message={error} />

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Unit Details</h1>
          <p>{formatText(unit.UnitName)}</p>
        </div>
        <div className="page__header-actions">
          <Link to={ROUTES.UNITS} className="btn btn--ghost">
            Back to List
          </Link>
          {unit.IsLocked ? (
            <span
              className="btn btn--primary btn--disabled"
              aria-disabled="true"
              title="This unit is locked and cannot be edited"
            >
              Edit Unit
            </span>
          ) : (
            <Link to={unitRoutes.edit(unit.UnitCode)}>
              <Button>Edit Unit</Button>
            </Link>
          )}
        </div>
      </header>

      <div className="form-card">
        <UnitFormFields
          formData={unit}
          errors={{}}
          onChange={() => {}}
          readOnly
        />
      </div>
    </div>
  )
}
