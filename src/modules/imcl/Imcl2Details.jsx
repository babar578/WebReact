import { Link, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useImcl2 } from '../../hooks/useImcl2'
import { groupLookupService } from '../../services/groupLookupService'
import { ROUTES, imcl2Routes } from '../../constants/routes'
import { Imcl2FormFields } from './Imcl2FormFields'
import { PageLoader, PageError } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatText } from '../../utils/formatters'

export default function Imcl2Details() {
  const { id } = useParams()
  const { row, loading, error } = useImcl2(id)
  const [groupOptions, setGroupOptions] = useState([])

  useEffect(() => {
    groupLookupService.getGroupOptions().then(setGroupOptions).catch(() => setGroupOptions([]))
  }, [])

  if (loading) return <PageLoader message="Loading Item Level 2..." />
  if (error) return <PageError message={error} />

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Item - Level 2 Details</h1>
          <p>{formatText(row.IMCL2Name)}</p>
        </div>
        <div className="page__header-actions">
          <Link to={ROUTES.IMCL2} className="btn btn--ghost">Back to List</Link>
          {row.IsLocked ? (
            <span className="btn btn--primary btn--disabled" aria-disabled="true">Edit</span>
          ) : (
            <Link to={imcl2Routes.edit(row.IMCL2Code)}><Button>Edit</Button></Link>
          )}
        </div>
      </header>
      <div className="form-card">
        <Imcl2FormFields formData={row} errors={{}} onChange={() => {}} readOnly groupOptions={groupOptions} />
      </div>
    </div>
  )
}
