import { useCallback } from 'react'
import Button from '../../../components/common/Button'
import { printElementById } from '../../../utils/reportPrint'

/**
 * Modal preview wrapper for report print views.
 */
export default function ReportPrintModal({
  isOpen,
  title,
  printElementId,
  printDisabled = false,
  onClose,
  onPrintError,
  children,
}) {
  const handlePrint = useCallback(() => {
    if (!printElementId || printDisabled) return

    const ok = printElementById(printElementId)
    if (!ok) {
      onPrintError?.('Print content is not ready yet. Wait for the preview to load.')
    }
  }, [printElementId, printDisabled, onPrintError])

  if (!isOpen) return null

  return (
    <div className="report-print-modal-overlay" onClick={onClose}>
      <div
        className="report-print-modal"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={title || 'Print preview'}
      >
        <header className="report-print-modal__header">
          <h2>{title || 'Print preview'}</h2>
          <div className="report-print-modal__actions">
            <Button type="button" variant="ghost" onClick={onClose}>
              Close
            </Button>
            <Button type="button" onClick={handlePrint} disabled={printDisabled}>
              Print
            </Button>
          </div>
        </header>
        <div className="report-print-modal__body">{children}</div>
      </div>
    </div>
  )
}
