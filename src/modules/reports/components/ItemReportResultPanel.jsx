import { useState } from 'react'
import { formatDate } from '../../../utils/formatters'
import Button from '../../../components/common/Button'
import { printElementById } from '../../../utils/reportPrint'

/**
 * Result tab — criteria summary, Go Back, Detail / Print Out accordion.
 */
export default function ItemReportResultPanel({
  criteria,
  storeName,
  itemName,
  showByReferenceDate = false,
  onGoBack,
  detailContent,
  printElementId,
  printContent,
  printDisabled = false,
}) {
  const [detailOpen, setDetailOpen] = useState(true)
  const [printOpen, setPrintOpen] = useState(false)

  const handlePrint = () => {
    if (!printElementId || printDisabled) return
    printElementById(printElementId)
  }

  return (
    <div className="item-report-result">
      <section className="form-section form-section--ajv-panel report-criteria-summary">
        <h2 className="form-section__title form-section__title--reverse">Fill Criteria</h2>
        <div className="report-criteria-summary__grid">
          <div>
            <span className="report-criteria-summary__label">From Date</span>
            <strong>{formatDate(criteria.DateFrom)}</strong>
          </div>
          <div>
            <span className="report-criteria-summary__label">To Date</span>
            <strong>{formatDate(criteria.DateTo)}</strong>
          </div>
          {storeName && (
            <div>
              <span className="report-criteria-summary__label">Store</span>
              <strong>{storeName}</strong>
            </div>
          )}
          {itemName && (
            <div>
              <span className="report-criteria-summary__label">Item</span>
              <strong>{itemName}</strong>
            </div>
          )}
          {showByReferenceDate && (
            <div>
              <span className="report-criteria-summary__label">By Reference Date</span>
              <strong>{criteria.ByReferenceDate ? 'Yes' : 'No'}</strong>
            </div>
          )}
        </div>
        <div className="form-card__actions">
          <Button type="button" variant="ghost" onClick={onGoBack}>
            Go Back
          </Button>
        </div>
      </section>

      <div className="report-accordion">
        <div className="report-accordion__section">
          <button
            type="button"
            className="report-accordion__toggle"
            onClick={() => setDetailOpen((o) => !o)}
            aria-expanded={detailOpen}
          >
            {detailOpen ? '▼' : '▸'} Detail
          </button>
          {detailOpen && <div className="report-accordion__body">{detailContent}</div>}
        </div>

        <div className="report-accordion__section">
          <button
            type="button"
            className="report-accordion__toggle"
            onClick={() => setPrintOpen((o) => !o)}
            aria-expanded={printOpen}
          >
            {printOpen ? '▼' : '▸'} Print Out
          </button>
          {printOpen && (
            <div className="report-accordion__body report-accordion__body--print">
              <div className="grid-toolbar">
                <div className="grid-toolbar__actions">
                  <Button type="button" onClick={handlePrint} disabled={printDisabled}>
                    Print
                  </Button>
                </div>
              </div>
              {printContent}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
