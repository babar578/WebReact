import { createContext, useCallback, useContext, useMemo, useState } from 'react'

const ToastContext = createContext(null)

/**
 * Lightweight toast notifications — used by AJV and other modules for API feedback.
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const dismiss = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }, [])

  const showToast = useCallback((message, { type = 'info', duration = 4000 } = {}) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2)}`
    setToasts((prev) => [...prev, { id, message, type }])
    if (duration > 0) {
      setTimeout(() => dismiss(id), duration)
    }
    return id
  }, [dismiss])

  const value = useMemo(
    () => ({
      showToast,
      showSuccess: (msg, opts) => showToast(msg, { type: 'success', ...opts }),
      showError: (msg, opts) => showToast(msg, { type: 'error', duration: 6000, ...opts }),
      showInfo: (msg, opts) => showToast(msg, { type: 'info', ...opts }),
    }),
    [showToast]
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-container" aria-live="polite">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast toast--${toast.type}`}>
            <span className="toast__message">{toast.message}</span>
            <button type="button" className="toast__close" onClick={() => dismiss(toast.id)}>
              ×
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast() {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used within ToastProvider')
  return ctx
}
