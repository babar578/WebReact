/**
 * Modal dialog for setup form add/edit popups.
 */
export default function FormModal({
  isOpen,
  title,
  onClose,
  children,
  footer,
  size = 'md',
}) {
  if (!isOpen) return null

  const sizeClass =
    size === 'lg' ? 'modal--lg' : size === 'xl' ? 'modal--xl' : ''

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" onClick={onClose}>
      <div
        className={`modal modal--form ${sizeClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="modal__header">
          <h3 className="modal__title">{title}</h3>
          <button type="button" className="modal__close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </header>
        <div className="modal__body">{children}</div>
        {footer && <div className="modal__footer">{footer}</div>}
      </div>
    </div>
  )
}
