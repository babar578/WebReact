import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useGroup } from '../../hooks/useGroups'
import { glAccountLookupService } from '../../services/glAccountLookupService'
import { ROUTES, groupRoutes } from '../../constants/routes'
import { GroupFormFields } from './GroupFormFields'
import { PageLoader, PageError } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatText } from '../../utils/formatters'

/**
 * Group detail view — read-only form controls, no Save button.
 *
 * View flow:
 *   /setups/groups/view/:id → useGroup → GettSC_IMGroupByCodeAsync
 */
export default function GroupDetails() {
  const { id } = useParams()
  const { group, loading, error } = useGroup(id)
  const [glAccountOptions, setGlAccountOptions] = useState([])

  useEffect(() => {
    glAccountLookupService.getGlAccounts().then(setGlAccountOptions).catch(() => setGlAccountOptions([]))
  }, [])

  if (loading) return <PageLoader message="Loading group..." />
  if (error) return <PageError message={error} />

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>Group Details</h1>
          <p>{formatText(group.GroupName)}</p>
        </div>
        <div className="page__header-actions">
          <Link to={ROUTES.GROUPS} className="btn btn--ghost">
            Back to List
          </Link>
          {group.IsLocked ? (
            <span
              className="btn btn--primary btn--disabled"
              aria-disabled="true"
              title="This group is locked and cannot be edited"
            >
              Edit Group
            </span>
          ) : (
            <Link to={groupRoutes.edit(group.GroupCode)}>
              <Button>Edit Group</Button>
            </Link>
          )}
        </div>
      </header>

      <div className="form-card">
        <GroupFormFields
          formData={group}
          errors={{}}
          onChange={() => {}}
          readOnly
          glAccountOptions={glAccountOptions}
        />
      </div>
    </div>
  )
}
