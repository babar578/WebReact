import { formatText } from '../../../utils/formatters'
import {
  buildItemLedgerParticulars,
  buildItemReportDateSubtitle,
  formatItemQty,
  formatItemReportDate,
  groupItemLedgerRows,
  sumItemLedgerGroupAmounts,
} from '../../../utils/itemLedgerPrintUtils'

export default function ItemLedgerPrintView({
  rows,
  criteria,
  config,
  companyName = '',
  companyAddress = '',
}) {
  const groups = groupItemLedgerRows(rows)
  const printTitle = `${config?.printTitle || 'Item Detail Report'} — ${buildItemReportDateSubtitle(criteria)}`
  const fyName = groups[0]?.header?.FYName || rows[0]?.FYName || ''

  return (
    <div
      id="item-ledger-print"
      className="item-ledger-print-rpt"
      data-print-title={printTitle}
    >
      <header className="item-ledger-print-rpt__page-header">
        <div className="item-ledger-print-rpt__header-top">
          <div />
          <div className="item-ledger-print-rpt__titles">
            {companyName && <div className="item-ledger-print-rpt__company">{companyName}</div>}
            {companyAddress && (
              <div className="item-ledger-print-rpt__address">{companyAddress}</div>
            )}
            <h1 className="item-ledger-print-rpt__main-title">
              {config?.printTitle || 'Item Detail Report'}
            </h1>
            <p className="item-ledger-print-rpt__sub-title">
              {config?.printSubtitle || 'Item Report'}
            </p>
          </div>
        </div>
        <hr className="item-ledger-print-rpt__rule" />
      </header>

      {groups.map((group) => {
        const h = group.header
        const totals = sumItemLedgerGroupAmounts(group.rows)
        return (
          <section key={group.key} className="item-ledger-print-rpt__group">
            <div className="item-ledger-print-rpt__group-header">
              <div>
                <strong>Store Name:</strong> {formatText(h.StoreName)}
              </div>
              <div className="item-ledger-print-rpt__fy">
                Financial Year {formatText(fyName)}
              </div>
              <div>
                <span>Batch No: {formatText(h.BatchNo)}</span>
                <span> Grade Name: {formatText(h.GradeName)}</span>
                <span> Sr No: {formatText(h.SrNo)}</span>
              </div>
              <div className="item-ledger-print-rpt__item-name">
                Item Name: <strong>{formatText(h.IMCL4Name)}</strong>
                {h.UnitName ? ` [${formatText(h.UnitName)}]` : ''}
              </div>
            </div>

            <table className="item-ledger-print-rpt__table">
              <thead>
                <tr>
                  <th>Ledger #</th>
                  <th>Ledger Dt</th>
                  <th>Particulars</th>
                  <th className="num">Opening Qty</th>
                  <th className="num">Received</th>
                  <th className="num">Issue Qty</th>
                  <th className="num">Closing Qty</th>
                </tr>
              </thead>
              <tbody>
                {group.rows.map((row, idx) => (
                  <tr key={`${row.TrnNo}-${idx}`}>
                    <td>{row.TrnNo}</td>
                    <td>{formatItemReportDate(row.TrnDate)}</td>
                    <td className="item-ledger-print-rpt__particulars">
                      {buildItemLedgerParticulars(row)}
                    </td>
                    <td className="num">{formatItemQty(row.QtyOP)}</td>
                    <td className="num">{formatItemQty(row.QtyR)}</td>
                    <td className="num">{formatItemQty(row.QtyI)}</td>
                    <td className="num">{formatItemQty(row.QtyCL_RT ?? row.QtyCL)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="item-ledger-print-rpt__group-footer">
              <div className="item-ledger-print-rpt__group-totals">
                <span>Prepared By: {formatText(h.UName)}</span>
                <span className="num">OP: {formatItemQty(totals.amtOPBase)}</span>
                <span className="num">R: {formatItemQty(totals.amtRBase)}</span>
                <span className="num">I: {formatItemQty(totals.amtIBase)}</span>
              </div>
              <div className="item-ledger-print-rpt__signatures">
                <span>Prepared By</span>
                <span>Checked By</span>
              </div>
            </div>
          </section>
        )
      })}
    </div>
  )
}
