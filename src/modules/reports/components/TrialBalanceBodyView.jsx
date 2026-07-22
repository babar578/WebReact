import { formatText } from '../../../utils/formatters'
import { sumColumn } from '../../../utils/reportLedgerUtils'
import {
  formatTrialBalanceAmount,
  getTrialBalanceFyName,
} from '../../../utils/trialBalancePrintUtils'

const SIGNATURE_LABELS = ['Prepared By', 'Checked By', 'Authorized By', 'Approved By']

/**
 * Trial Balance table — shared by screen grid and print (rpt_TG_Trl.repx).
 */
export default function TrialBalanceBodyView({ rows, showSignatures = true }) {
  if (!rows?.length) return null

  const fyName = getTrialBalanceFyName(rows)
  const totalOp = sumColumn(rows, 'AmtOPBase')
  const totalDr = sumColumn(rows, 'AmtDRBase')
  const totalCr = sumColumn(rows, 'AmtCRBase')
  const totalCl = sumColumn(rows, 'AmtCLBase')

  return (
    <div className="trb-print-rpt__body">
      {fyName && (
        <div className="trb-print-rpt__fy-row">
          Financial Year <strong>{formatText(fyName)}</strong>
        </div>
      )}

      <table className="trb-print-rpt__table">
        <thead>
          <tr>
            <th className="col-code">Account Code</th>
            <th className="col-title">Account Title</th>
            <th className="col-amt num">Opening</th>
            <th className="col-amt num">Debit</th>
            <th className="col-amt num">Credit</th>
            <th className="col-amt num">Closing</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={`${row.GLCL4Code}-${idx}`} className="trb-print-rpt__data-row">
              <td className="col-code">{formatText(row.GLCL4Abbr)}</td>
              <td className="col-title">{formatText(row.GLCL4Name)}</td>
              <td className="col-amt num">{formatTrialBalanceAmount(row.AmtOPBase)}</td>
              <td className="col-amt num">{formatTrialBalanceAmount(row.AmtDRBase)}</td>
              <td className="col-amt num">{formatTrialBalanceAmount(row.AmtCRBase)}</td>
              <td className="col-amt num">{formatTrialBalanceAmount(row.AmtCLBase)}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="trb-print-rpt__total-row">
            <td colSpan={2} className="trb-print-rpt__total-spacer" />
            <td className="col-amt num">{formatTrialBalanceAmount(totalOp)}</td>
            <td className="col-amt num">{formatTrialBalanceAmount(totalDr)}</td>
            <td className="col-amt num">{formatTrialBalanceAmount(totalCr)}</td>
            <td className="col-amt num">{formatTrialBalanceAmount(totalCl)}</td>
          </tr>
        </tfoot>
      </table>

      {showSignatures && (
        <div className="trb-print-rpt__signatures">
          {SIGNATURE_LABELS.map((label) => (
            <div key={label} className="trb-print-rpt__sig">
              <span>{label}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
