import { formatDate, formatNumber, formatText } from '../../../utils/formatters'
import { sumSpLineTotals, spInvoiceTypeLabel } from '../../../utils/spPrintUtils'

/**
 * rpt_TI_SP.repx layout — purchase / sale invoice print.
 */
export default function SpInvoicePrintView({
  header,
  lines,
  config,
  partyLabel = 'Supplier',
  companyName = '',
}) {
  if (!header) return null

  const totals = sumSpLineTotals(lines)
  const netAmount = Number(header.xAmtNet) || totals.net
  const isDraft = !header.IsLocked
  const title = config?.printTitle || config?.label || 'Invoice'
  const printTitle = `${title} — ${header.SPInvNoF || ''}`
  const curAbbr = formatText(header.CurAbbr || header.CurName)
  const showDocDate = Boolean(String(header.DocNo || '').trim())

  return (
    <div id="sp-invoice-print" className="sp-print-rpt" data-print-title={printTitle}>
      {isDraft && <div className="draft-watermark">DRAFT</div>}

      <header className="sp-print-rpt__page-header">
        {companyName && <div className="sp-print-rpt__company">{companyName}</div>}
        <h1 className="sp-print-rpt__title">{title}</h1>
        <hr className="sp-print-rpt__rule" />
      </header>

      <section className="sp-print-rpt__inv-meta">
        <div className="sp-print-rpt__inv-col">
          <div className="sp-print-rpt__row">
            <span className="sp-print-rpt__lbl">Invoice #</span>
            <strong>{formatText(header.SPInvNoF)}</strong>
          </div>
          <div className="sp-print-rpt__row">
            <span className="sp-print-rpt__lbl">Store</span>
            <strong>{formatText(header.StoreName)}</strong>
          </div>
          <div className="sp-print-rpt__row">
            <span className="sp-print-rpt__lbl">Due Date</span>
            <span>{formatDate(header.DueDate)}</span>
          </div>
          <div className="sp-print-rpt__row">
            <span className="sp-print-rpt__lbl">Document #</span>
            <strong>{formatText(header.DocNo)}</strong>
            {showDocDate && (
              <>
                <span className="sp-print-rpt__lbl sp-print-rpt__lbl--inline">Date</span>
                <span>{formatDate(header.DocDate)}</span>
              </>
            )}
          </div>
        </div>

        <div className="sp-print-rpt__inv-col sp-print-rpt__inv-col--mid">
          <div className="sp-print-rpt__row">
            <span className="sp-print-rpt__lbl">Date</span>
            <strong>{formatDate(header.SPInvDate)}</strong>
          </div>
        </div>

        <div className="sp-print-rpt__inv-col sp-print-rpt__inv-col--right">
          <div className="sp-print-rpt__row">
            <strong>{formatText(header.CurName)}</strong>
          </div>
          <div className="sp-print-rpt__row">
            <span className="sp-print-rpt__lbl">Rate</span>
            <span className="num">{formatNumber(header.ExRate)}</span>
          </div>
          <div className="sp-print-rpt__row">
            <span className="sp-print-rpt__lbl">Invoice Unique ID</span>
            <strong>{header.SPInvNo}</strong>
          </div>
          <div className="sp-print-rpt__row">
            <span className="sp-print-rpt__lbl">Invoice Type</span>
            <strong>{spInvoiceTypeLabel(header)}</strong>
          </div>
        </div>
      </section>

      <section className="sp-print-rpt__party">
        <div className="sp-print-rpt__party-grid">
          <div className="sp-print-rpt__row">
            <span className="sp-print-rpt__lbl">Name</span>
            <strong>{formatText(header.GLCL4Name)}</strong>
          </div>
          <div className="sp-print-rpt__row">
            <span className="sp-print-rpt__lbl">Address</span>
            <span>{formatText(header.PAddress)}</span>
          </div>
          <div className="sp-print-rpt__row sp-print-rpt__row--pair">
            <span className="sp-print-rpt__lbl">NTN #</span>
            <span>{formatText(header.NTNNo)}</span>
            <span className="sp-print-rpt__lbl sp-print-rpt__lbl--inline">GST #</span>
            <span>{formatText(header.GSTNo)}</span>
          </div>
          <div className="sp-print-rpt__row">
            <span className="sp-print-rpt__lbl">Person</span>
            <span>{formatText(header.CPerson)}</span>
          </div>
          <div className="sp-print-rpt__row">
            <span className="sp-print-rpt__lbl">CNIC #</span>
            <span>{formatText(header.CNICNo)}</span>
          </div>
          <div className="sp-print-rpt__row sp-print-rpt__row--pair">
            <span className="sp-print-rpt__lbl">Phone</span>
            <span>{formatText(header.Phone)}</span>
            <span className="sp-print-rpt__lbl sp-print-rpt__lbl--inline">Mobile</span>
            <span>{formatText(header.Mobile)}</span>
          </div>
          <div className="sp-print-rpt__row">
            <span className="sp-print-rpt__lbl">Email</span>
            <span>{formatText(header.Email)}</span>
          </div>
        </div>

        <div className="sp-print-rpt__flags">
          <label className="sp-print-rpt__flag">
            <input type="checkbox" readOnly checked={Boolean(header.IsLocked)} />
            Locked
          </label>
          <label className="sp-print-rpt__flag">
            <input type="checkbox" readOnly checked={Boolean(header.IsPosted)} />
            Posted
          </label>
        </div>
      </section>

      <table className="sp-print-rpt__table">
        <thead>
          <tr>
            <th className="col-line">Line #</th>
            <th className="col-item">Item Name</th>
            <th className="col-uom">UOM</th>
            <th className="col-qty num">Quantity</th>
            <th className="col-qty num">Qty FOC</th>
            <th className="col-rate num">
              Rate <span className="sp-print-rpt__cur">({curAbbr})</span>
            </th>
            <th className="col-amt num">
              Amount <span className="sp-print-rpt__cur">({curAbbr})</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {(lines || []).map((line) => (
            <tr key={line._id || line.SPInvLNo}>
              <td className="col-line">{line.SPInvLNo}</td>
              <td className="col-item">
                <strong>{formatText(line.IMCL4Name || line.IMCL4Code)}</strong>
              </td>
              <td className="col-uom">{formatText(line.UnitName)}</td>
              <td className="col-qty num">{formatNumber(line.Qty)}</td>
              <td className="col-qty num">{formatNumber(line.QtyFOC)}</td>
              <td className="col-rate num">{formatNumber(line.Rate)}</td>
              <td className="col-amt num">{formatNumber(line.xAmtGross)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <footer className="sp-print-rpt__footer">
        {header.Remarks ? (
          <div className="sp-print-rpt__remarks">
            <span className="sp-print-rpt__lbl">Remarks</span>
            <strong>{formatText(header.Remarks)}</strong>
          </div>
        ) : null}

        <div className="sp-print-rpt__totals">
          <div className="sp-print-rpt__total-row sp-print-rpt__total-row--bold">
            <span>Gross Amount without Discount</span>
            <span className="num">{formatNumber(totals.gross)}</span>
          </div>
          <div className="sp-print-rpt__total-row">
            <span>Discount</span>
            <span className="num">{formatNumber(totals.disc)}</span>
          </div>
          <div className="sp-print-rpt__total-row sp-print-rpt__total-row--bold">
            <span>Gross Amount with Discount</span>
            <span className="num">{formatNumber(totals.grossAfterDisc)}</span>
          </div>
          <div className="sp-print-rpt__total-row">
            <span>With Holding Tax</span>
            <span className="num">{formatNumber(totals.wht)}</span>
          </div>
          <div className="sp-print-rpt__total-row">
            <span>GST</span>
            <span className="num">{formatNumber(totals.gst)}</span>
          </div>
          <div className="sp-print-rpt__total-row">
            <span>Freight</span>
            <span className="num">{formatNumber(totals.freight)}</span>
          </div>
          <div className="sp-print-rpt__total-row sp-print-rpt__total-row--net">
            <span>
              Net Amount <span className="sp-print-rpt__cur">({curAbbr})</span>
            </span>
            <span className="num">{formatNumber(netAmount)}</span>
          </div>
        </div>

        <div className="sp-print-rpt__signatures">
          <div className="sp-print-rpt__sig">
            <span>Prepared By</span>
            <strong>{formatText(header.UName)}</strong>
          </div>
          <div className="sp-print-rpt__sig">
            <span>Verified By</span>
          </div>
          <div className="sp-print-rpt__sig">
            <span>Approved By</span>
          </div>
        </div>
      </footer>

      <div className="sp-print-rpt__page-info">
        <span>{partyLabel}: {formatText(header.GLCL4Name)}</span>
        <span>{new Date().toLocaleString()}</span>
      </div>
    </div>
  )
}
