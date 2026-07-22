import { Link } from 'react-router-dom'

const LOCKED_HINT = 'This record is locked — edit and delete are disabled'

/**
 * View / Edit / Delete actions for setup module grids (Currency, Department, etc.).
 * When isLocked is true, Edit and Delete are disabled; View remains available.
 */
export default function SetupRowActions({
  isLocked,
  viewTo,
  editTo,
  onDelete,
  lockedHint = LOCKED_HINT,
  showDelete = true,
}) {
  return (
    <>
      <Link to={viewTo} className="btn btn--ghost btn--sm">
        View
      </Link>
      {isLocked ? (
        <span
          className="btn btn--ghost btn--sm btn--disabled"
          aria-disabled="true"
          title={lockedHint}
        >
          Edit
        </span>
      ) : (
        <Link to={editTo} className="btn btn--ghost btn--sm">
          Edit
        </Link>
      )}
      {showDelete && (
        <button
          type="button"
          className="btn btn--danger btn--sm"
          disabled={isLocked}
          title={isLocked ? lockedHint : undefined}
          onClick={onDelete}
        >
          Delete
        </button>
      )}
    </>
  )
}
