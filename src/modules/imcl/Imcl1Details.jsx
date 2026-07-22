import { Link, useParams } from 'react-router-dom'
import { useImcl1 } from '../../hooks/useImcl1'
import { ROUTES, imcl1Routes } from '../../constants/routes'
import { Imcl1FormFields } from './Imcl1FormFields'
import { PageLoader, PageError } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatText } from '../../utils/formatters'

/** IMCL1 read-only view — /item-classification/imcl1/view/:id */
export default function Imcl1Details() {
  const { id } = useParams()
  const { row, loading, error } = useImcl1(id)

  if (loading) return <PageLoader message="Loading Item Level 1..." />
  if (error) return <PageError message={error} />

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Item - Level 1 Details</h1>
          <p>{formatText(row.IMCL1Name)}</p>
        </div>
        <div className="page__header-actions">
          <Link to={ROUTES.IMCL1} className="btn btn--ghost">Back to List</Link>
          {row.IsLocked ? (
            <span className="btn btn--primary btn--disabled" aria-disabled="true" title="Locked">
              Edit
            </span>
          ) : (
            <Link to={imcl1Routes.edit(row.IMCL1Code)}><Button>Edit</Button></Link>
          )}
        </div>
      </header>
      <div className="form-card">
        <Imcl1FormFields formData={row} errors={{}} onChange={() => {}} readOnly />
      </div>
    </div>
  )
}
