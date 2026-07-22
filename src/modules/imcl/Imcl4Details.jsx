import { Link, useParams } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useImcl4 } from '../../hooks/useImcl4'
import { imcl3LookupService } from '../../services/imcl3LookupService'
import { groupLookupService } from '../../services/groupLookupService'
import { unitLookupService } from '../../services/unitLookupService'
import { typeLookupService } from '../../services/typeLookupService'
import { taxLookupService } from '../../services/taxLookupService'
import { ROUTES, imcl4Routes } from '../../constants/routes'
import { Imcl4FormFields } from './Imcl4FormFields'
import { PageLoader, PageError } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatText } from '../../utils/formatters'

export default function Imcl4Details() {
  const { id } = useParams()
  const { row, loading, error } = useImcl4(id)
  const [lookups, setLookups] = useState({
    imcl3: [], groups: [], units: [], types: [], taxes: [],
  })

  useEffect(() => {
    Promise.all([
      imcl3LookupService.getImcl3Options(),
      groupLookupService.getGroupOptions(),
      unitLookupService.getUnitOptions(),
      typeLookupService.getTypeOptions(),
      taxLookupService.getTaxOptions(),
    ])
      .then(([imcl3, groups, units, types, taxes]) => {
        setLookups({ imcl3, groups, units, types, taxes })
      })
      .catch(() => setLookups({ imcl3: [], groups: [], units: [], types: [], taxes: [] }))
  }, [])

  if (loading) return <PageLoader message="Loading item..." />
  if (error) return <PageError message={error} />

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Item - Level 4 Details</h1>
          <p>{formatText(row.IMCL4Name)}</p>
        </div>
        <div className="page__header-actions">
          <Link to={ROUTES.IMCL4} className="btn btn--ghost">Back to List</Link>
          {row.IsLocked ? (
            <span className="btn btn--primary btn--disabled" aria-disabled="true">Edit</span>
          ) : (
            <Link to={imcl4Routes.edit(row.IMCL4Code)}><Button>Edit</Button></Link>
          )}
        </div>
      </header>
      <div className="form-card">
        <Imcl4FormFields
          formData={row}
          errors={{}}
          onChange={() => {}}
          readOnly
          imcl3Options={lookups.imcl3}
          groupOptions={lookups.groups}
          unitOptions={lookups.units}
          typeOptions={lookups.types}
          taxOptions={lookups.taxes}
        />
      </div>
    </div>
  )
}
