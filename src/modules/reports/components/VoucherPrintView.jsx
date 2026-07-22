import { formatDate, formatNumber, formatText } from '../../../utils/formatters'
import { sumLineAmounts } from '../../../models/VoucherModel'

function displayDocDate(header) {
  return formatDate(header.DocDate || header.VrDate)
}

/**
 * RptAJVrs.repx layout — voucher print (AJV, BPV, BRV, CPV, CRV).
 * Particulars column = GLCL4Name only (matches legacy DevExpress report).
 */
export default function VoucherPrintView({ header, lines, config }) {
  if (!header) return null

  const totals = sumLineAmounts(lines || [])
  const isDraft = !header.IsLocked
  const title = config?.printTitle || config?.label || 'Vouchers'
  const printTitle = `${title} — ${header.VrNoF || ''}`

  return (
    <div
      id="voucher-print"
      className="voucher-print-rpt"
      data-print-title={printTitle}
    >
      {isDraft && <div className="draft-watermark">DRAFT</div>}

      <header className="voucher-print-rpt__header">
        <h1 className="voucher-print-rpt__title">{title}</h1>
        <hr className="voucher-print-rpt__rule" />

        <div className="voucher-print-rpt__meta">
          <div className="voucher-print-rpt__meta-col">
            <div className="voucher-print-rpt__meta-row">
              <span className="voucher-print-rpt__label">Voucher #</span>
              <span>{formatText(header.VrNoF)}</span>
            </div>
            <div className="voucher-print-rpt__meta-row">
              <span className="voucher-print-rpt__label">Due Date</span>
              <span>{formatDate(header.DueDate)}</span>
            </div>
            <div className="voucher-print-rpt__meta-row">
              <span className="voucher-print-rpt__label">Document #</span>
              <span>{formatText(header.DocNo)}</span>
            </div>
          </div>

          <div className="voucher-print-rpt__meta-col voucher-print-rpt__meta-col--right">
            <div className="voucher-print-rpt__meta-row">
              <span className="voucher-print-rpt__label">Date:</span>
              <span>{displayDocDate(header)}</span>
            </div>
            <div className="voucher-print-rpt__meta-row">
              <span className="voucher-print-rpt__label voucher-print-rpt__label--cur">
                {formatText(header.CurName)}
              </span>
            </div>
            <div className="voucher-print-rpt__meta-row">
              <span className="voucher-print-rpt__label">Rate</span>
              <span className="num">{formatNumber(header.ExRate)}</span>
            </div>
          </div>
        </div>
      </header>

      <table className="voucher-print-rpt__table">
        <thead>
          <tr>
            <th className="col-line">Line #</th>
            <th className="col-particulars">Particulars</th>
            <th className="col-amt num">Debit</th>
            <th className="col-amt num">Credit</th>
          </tr>
        </thead>
        <tbody>
          {(lines || []).map((line) => (
            <tr key={line._id || line.VrLNo}>
              <td className="col-line">{line.VrLNo}</td>
              <td className="col-particulars">{formatText(line.GLCL4Name || line.GLCL4Code)}</td>
              <td className="col-amt num">{formatNumber(line.AmtDR)}</td>
              <td className="col-amt num">{formatNumber(line.AmtCR)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <footer className="voucher-print-rpt__footer">
        <div className="voucher-print-rpt__totals">
          <div className="voucher-print-rpt__totals-spacer" />
          <div className="voucher-print-rpt__total-cell num">{formatNumber(totals.debit)}</div>
          <div className="voucher-print-rpt__total-cell num">{formatNumber(totals.credit)}</div>
        </div>

        <div className="voucher-print-rpt__flags">
          <label className="voucher-print-rpt__flag">
            <input type="checkbox" readOnly checked={Boolean(header.IsLocked)} />
            Locked
          </label>
          <label className="voucher-print-rpt__flag">
            <input type="checkbox" readOnly checked={Boolean(header.IsPosted)} />
            Posted
          </label>
        </div>

        <div className="voucher-print-rpt__signatures">
          <div className="voucher-print-rpt__sig">Prepared By</div>
          <div className="voucher-print-rpt__sig">Check By</div>
          <div className="voucher-print-rpt__sig">Authorized By</div>
          <div className="voucher-print-rpt__sig">Approved By</div>
        </div>
      </footer>

      <div className="voucher-print-rpt__page-info">
        <span>{new Date().toLocaleString()}</span>
      </div>
    </div>
  )
}
