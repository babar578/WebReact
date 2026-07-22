import { Link, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useImcl3 } from '../../hooks/useImcl3'
import { groupLookupService } from '../../services/groupLookupService'
import { ROUTES, imcl3Routes } from '../../constants/routes'
import { Imcl3FormFields } from './Imcl3FormFields'
import { PageLoader, PageError } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatText } from '../../utils/formatters'

export default function Imcl3Details() {
  const { id } = useParams()
  const { row, loading, error } = useImcl3(id)
  const [groupOptions, setGroupOptions] = useState([])

  useEffect(() => {
    groupLookupService.getGroupOptions().then(setGroupOptions).catch(() => setGroupOptions([]))
  }, [])

  if (loading) return <PageLoader message="Loading Item Level 3..." />
  if (error) return <PageError message={error} />

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Item - Level 3 Details</h1>
          <p>{formatText(row.IMCL3Name)}</p>
        </div>
        <div className="page__header-actions">
          <Link to={ROUTES.IMCL3} className="btn btn--ghost">Back to List</Link>
          {row.IsLocked ? (
            <span className="btn btn--primary btn--disabled" aria-disabled="true">Edit</span>
          ) : (
            <Link to={imcl3Routes.edit(row.IMCL3Code)}><Button>Edit</Button></Link>
          )}
        </div>
      </header>
      <div className="form-card">
        <Imcl3FormFields formData={row} errors={{}} onChange={() => {}} readOnly groupOptions={groupOptions} />
      </div>
    </div>
  )
}
