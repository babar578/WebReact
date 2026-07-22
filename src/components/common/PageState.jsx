/**
 * Loading and error states — reusable across list/detail pages.
 */
export function PageLoader({ message = 'Loading...' }) {
  return (
    <div className="page-state">
      <div className="spinner" />
      <p>{message}</p>
    </div>
  )
}

export function PageError({ message, onRetry }) {
  return (
    <div className="page-state page-state--error">
      <p>{message}</p>
      {onRetry && (
        <button type="button" className="btn btn--primary" onClick={onRetry}>
          Try Again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ message }) {
  return (
    <div className="page-state">
      <p>{message}</p>
    </div>
  )
}
