import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useUsers } from '../../hooks/useUsers'
import { userService } from '../../services/userService'
import { ROUTES } from '../../constants/routes'
import UserTable from '../../components/users/UserTable'
import ConfirmModal from '../../components/common/ConfirmModal'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import Button from '../../components/common/Button'

/**
 * User list page — GET /api/tSC_U/GetTSC_UAsync
 */
export default function UserListPage() {
  const { users, loading, error, refresh } = useUsers()
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      // Backend has no DELETE endpoint — we soft-delete by setting IsActive = false
      await userService.deactivate(deleteTarget)
      setDeleteTarget(null)
      refresh()
    } catch (err) {
      alert(err.response?.data || err.message || 'Failed to deactivate user')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>User Management</h1>
          <p>Manage application users via the tSC_U API</p>
        </div>
        <Link to={ROUTES.USER_CREATE}>
          <Button>Add User</Button>
        </Link>
      </header>

      {loading && <PageLoader message="Loading users..." />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && users.length === 0 && (
        <EmptyState message="No users found. Create your first user." />
      )}
      {!loading && !error && users.length > 0 && (
        <UserTable users={users} onDelete={setDeleteTarget} />
      )}

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        title="Deactivate User"
        message={`Are you sure you want to deactivate "${deleteTarget}"? The backend does not expose a hard delete — this sets IsActive to false.`}
        confirmLabel={deleting ? 'Processing...' : 'Deactivate'}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
