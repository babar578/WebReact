import { formatText } from '../../../utils/formatters'
import { buildItemReportDateSubtitle, formatItemReportDate } from '../../../utils/itemLedgerPrintUtils'
import { formatItemTrialQty, sortItemTrialRows } from '../../../utils/itemTrialPrintUtils'

export default function ItemTrialPrintView({
  rows,
  criteria,
  config,
  companyName = '',
  companyAddress = '',
}) {
  const sorted = sortItemTrialRows(rows)
  const printTitle = `${config?.printTitle || 'Item Summary Report'} — ${buildItemReportDateSubtitle(criteria)}`
  const fyName = sorted[0]?.FYName || ''
  const storeName = sorted[0]?.StoreName || ''

  return (
    <div id="item-trial-print" className="item-trial-print-rpt" data-print-title={printTitle}>
      <header className="item-trial-print-rpt__page-header">
        <div className="item-trial-print-rpt__header-top">
          <div />
          <div className="item-trial-print-rpt__titles">
            {companyName && <div className="item-trial-print-rpt__company">{companyName}</div>}
            {companyAddress && (
              <div className="item-trial-print-rpt__address">{companyAddress}</div>
            )}
            <h1 className="item-trial-print-rpt__main-title">
              {config?.printTitle || 'Item Summary Report'}
            </h1>
            <p className="item-trial-print-rpt__sub-title">
              {config?.printSubtitle || 'Item Report'}
            </p>
          </div>
        </div>
        <hr className="item-trial-print-rpt__rule" />
        <div className="item-trial-print-rpt__meta-row">
          <span>
            <strong>Store Name:</strong> {formatText(storeName)}
          </span>
          <span className="item-trial-print-rpt__fy">
            Financial Year {formatText(fyName)}
          </span>
        </div>
      </header>

      <table className="item-trial-print-rpt__table">
        <thead>
          <tr>
            <th>Item Name</th>
            <th>Unit</th>
            <th>Batch</th>
            <th className="num">Opening</th>
            <th className="num">Debit</th>
            <th className="num">Credit</th>
            <th className="num">Closing</th>
          </tr>
        </thead>
        <tbody>
          {sorted.map((row, idx) => (
            <tr key={`${row.IMCL4Code}-${idx}`}>
              <td>{formatText(row.IMCL4Name)}</td>
              <td className="center">{formatText(row.UnitName)}</td>
              <td className="center">{formatText(row.BatchNo)}</td>
              <td className="num">{formatItemTrialQty(row.QtyOP)}</td>
              <td className="num">{formatItemTrialQty(row.QtyR)}</td>
              <td className="num">{formatItemTrialQty(row.QtyI)}</td>
              <td className="num">{formatItemTrialQty(row.QtyCL)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <footer className="item-trial-print-rpt__signatures">
        <div className="item-trial-print-rpt__sig">Prepared By</div>
        <div className="item-trial-print-rpt__sig">Checked By</div>
        <div className="item-trial-print-rpt__sig">Authorized By</div>
        <div className="item-trial-print-rpt__sig">Approved By</div>
      </footer>

      <div className="item-trial-print-rpt__page-info">
        <span>{buildItemReportDateSubtitle(criteria)}</span>
        <span>{new Date().toLocaleString()}</span>
      </div>
    </div>
  )
}
