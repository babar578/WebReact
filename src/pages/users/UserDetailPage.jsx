import { Link, useParams } from 'react-router-dom'
import { useUser } from '../../hooks/useUsers'
import { formatBoolean, formatText } from '../../utils/formatters'
import { ROUTES, userRoutes } from '../../constants/routes'
import { PageLoader, PageError } from '../../components/common/PageState'
import Button from '../../components/common/Button'

/**
 * User detail view — POST /api/tSC_U/GetTSC_UByCodeAsync
 */
export default function UserDetailPage() {
  const { username } = useParams()
  const { user, loading, error } = useUser(username)

  if (loading) return <PageLoader />
  if (error) return <PageError message={error} />

  const fields = [
    { label: 'Username', value: user.uName || user.UName },
    { label: 'Full Name', value: user.uFName || user.UFName },
    { label: 'Email', value: user.uEmail || user.UEmail },
    { label: 'Designation', value: user.uDesignation || user.UDesignation },
    { label: 'Title', value: user.uTitle || user.UTitle },
    { label: 'Gender', value: user.uGender || user.UGender },
    { label: 'User Type Code', value: user.uTypeCode ?? user.UTypeCode },
    { label: 'Active', value: formatBoolean(user.isActive ?? user.IsActive) },
    { label: 'Super Admin', value: formatBoolean(user.isSA ?? user.IsSA) },
    { label: 'Fetch MS', value: formatBoolean(user.isFetchMS ?? user.IsFetchMS) },
    { label: 'Locked', value: formatBoolean(user.isLocked ?? user.IsLocked) },
    { label: 'UID', value: user.uid || user.UID },
  ]

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>User Details</h1>
          <p>{formatText(user.uFName || user.UFName)}</p>
        </div>
        <div className="page__header-actions">
          <Link to={ROUTES.USERS} className="btn btn--ghost">
            Back to List
          </Link>
          <Link to={userRoutes.edit(username)}>
            <Button>Edit User</Button>
          </Link>
        </div>
      </header>

      <div className="detail-card">
        {fields.map(({ label, value }) => (
          <div key={label} className="detail-card__row">
            <span className="detail-card__label">{label}</span>
            <span className="detail-card__value">{formatText(value)}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
