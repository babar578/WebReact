import { Link } from 'react-router-dom'
import { formatBoolean, formatText } from '../../utils/formatters'
import { userRoutes } from '../../constants/routes'

/**
 * User list table — displays data from GET /api/tSC_U/GetTSC_UAsync.
 */
export default function UserTable({ users, onDelete }) {
  if (!users.length) {
    return null
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Username</th>
            <th>Full Name</th>
            <th>Email</th>
            <th>Designation</th>
            <th>Active</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => {
            const username = user.uName || user.UName
            return (
              <tr key={username}>
                <td>{formatText(username)}</td>
                <td>{formatText(user.uFName || user.UFName)}</td>
                <td>{formatText(user.uEmail || user.UEmail)}</td>
                <td>{formatText(user.uDesignation || user.UDesignation)}</td>
                <td>
                  <span
                    className={`badge ${user.isActive ?? user.IsActive ? 'badge--success' : 'badge--muted'}`}
                  >
                    {formatBoolean(user.isActive ?? user.IsActive)}
                  </span>
                </td>
                <td className="data-table__actions">
                  <Link to={userRoutes.detail(username)} className="btn btn--ghost btn--sm">
                    View
                  </Link>
                  <Link to={userRoutes.edit(username)} className="btn btn--ghost btn--sm">
                    Edit
                  </Link>
                  <button
                    type="button"
                    className="btn btn--danger btn--sm"
                    onClick={() => onDelete(username)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
