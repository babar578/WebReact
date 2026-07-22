import { Fragment } from 'react'
import { formatText } from '../../../utils/formatters'
import {
  formatLedgerDate,
  formatLedgerAmount,
  buildLedgerParticulars,
  buildLedgerDetailExtras,
  getLedgerClosingAmount,
} from '../../../utils/accountLedgerPrintUtils'
import { groupLedgerByKeyFld, sumColumn } from '../../../utils/reportLedgerUtils'

/**
 * Grouped account ledger body — shared by screen grid and print view (rpt_TG_Lgr).
 */
export default function AccountLedgerGroupedView({ rows, showSignatures = true }) {
  const groups = groupLedgerByKeyFld(rows)

  if (!groups.length) return null

  return (
    <>
      {groups.map((group) => {
        const curAbbr = group.curAbbrDflt || 'Base'
        const gOp = sumColumn(group.rows, 'AmtOPBase')
        const gDr = sumColumn(group.rows, 'AmtDRBase')
        const gCr = sumColumn(group.rows, 'AmtCRBase')

        return (
          <section key={group.key} className="ledger-print-rpt__group">
            <div className="ledger-print-rpt__group-head">
              <div className="ledger-print-rpt__group-meta">
                <div className="ledger-print-rpt__group-row">
                  <span className="ledger-print-rpt__label">Account Code</span>
                  <span>{formatText(group.accountAbbr)}</span>
                  {group.fyName && (
                    <span className="ledger-print-rpt__fy">
                      Financial Year <strong>{group.fyName}</strong>
                    </span>
                  )}
                </div>
                <div className="ledger-print-rpt__group-row">
                  <span className="ledger-print-rpt__label">Account Title</span>
                  <strong>{formatText(group.accountName)}</strong>
                </div>
                {group.accountGroup && (
                  <div className="ledger-print-rpt__group-row ledger-print-rpt__group-row--muted">
                    <span className="ledger-print-rpt__label">Account Group</span>
                    <span>{group.accountGroup}</span>
                  </div>
                )}
              </div>
            </div>

            <table className="ledger-print-rpt__table">
              <thead>
                <tr>
                  <th className="col-trn">Ledger #</th>
                  <th className="col-date">Ledger Date</th>
                  <th className="col-part">Particulars</th>
                  <th className="col-amt num">Opening [{curAbbr}]</th>
                  <th className="col-amt num">Debit [{curAbbr}]</th>
                  <th className="col-amt num">Credit [{curAbbr}]</th>
                  <th className="col-amt num">Closing [{curAbbr}]</th>
                </tr>
              </thead>
              <tbody>
                {group.rows.map((row, idx) => {
                  const extras = buildLedgerDetailExtras(row)
                  return (
                    <Fragment key={`${group.key}-${idx}`}>
                      <tr className="ledger-print-rpt__data-row">
                        <td className="col-trn">{row.TrnNo || row.VrNo || ''}</td>
                        <td className="col-date">{formatLedgerDate(row.TrnDate || row.VrDate)}</td>
                        <td className="col-part">
                          <span className="ledger-print-rpt__particulars">
                            {buildLedgerParticulars(row).split('\n').map((line, i) => (
                              <span key={i} className="ledger-print-rpt__part-line">
                                {line}
                              </span>
                            ))}
                          </span>
                        </td>
                        <td className="col-amt num">
                          {formatLedgerAmount(row.AmtOPBase ?? row.AmtOP)}
                        </td>
                        <td className="col-amt num">
                          {formatLedgerAmount(row.AmtDRBase ?? row.AmtDR)}
                        </td>
                        <td className="col-amt num">
                          {formatLedgerAmount(row.AmtCRBase ?? row.AmtCR)}
                        </td>
                        <td className="col-amt num">{formatLedgerAmount(getLedgerClosingAmount(row))}</td>
                      </tr>
                      {extras.map((extra, exIdx) => (
                        <tr key={`${group.key}-${idx}-x-${exIdx}`} className="ledger-print-rpt__extra-row">
                          <td colSpan={2} />
                          <td colSpan={5} className="ledger-print-rpt__extra-text">
                            {extra.text}
                          </td>
                        </tr>
                      ))}
                    </Fragment>
                  )
                })}
              </tbody>
            </table>

            <div className="ledger-print-rpt__group-footer">
              <div className="ledger-print-rpt__group-totals">
                <span className="ledger-print-rpt__totals-spacer" />
                <span className="ledger-print-rpt__total-cell num">{formatLedgerAmount(gOp)}</span>
                <span className="ledger-print-rpt__total-cell num">{formatLedgerAmount(gDr)}</span>
                <span className="ledger-print-rpt__total-cell num">{formatLedgerAmount(gCr)}</span>
              </div>
              {showSignatures && (
                <div className="ledger-print-rpt__signatures">
                  <div className="ledger-print-rpt__sig">
                    <span>Prepared By</span>
                    {group.preparedBy && <strong>{group.preparedBy}</strong>}
                  </div>
                  <div className="ledger-print-rpt__sig">
                    <span>Checked By</span>
                  </div>
                </div>
              )}
            </div>
          </section>
        )
      })}
    </>
  )
}

/** Flat rows for CSV/Excel export matching ledger grid columns */
export function flattenLedgerRowsForExport(rows) {
  const groups = groupLedgerByKeyFld(rows)
  const flat = []

  groups.forEach((group) => {
    group.rows.forEach((row) => {
      flat.push({
        AccountCode: group.accountAbbr,
        AccountName: group.accountName,
        TrnNo: row.TrnNo || row.VrNo || '',
        TrnDate: formatLedgerDate(row.TrnDate || row.VrDate),
        Particulars: buildLedgerParticulars(row).replace(/\n/g, ' '),
        Opening: row.AmtOPBase ?? row.AmtOP,
        Debit: row.AmtDRBase ?? row.AmtDR,
        Credit: row.AmtCRBase ?? row.AmtCR,
        Closing: getLedgerClosingAmount(row),
      })
    })
  })

  return flat
}

export const LEDGER_EXPORT_COLUMNS = [
  { key: 'AccountCode', label: 'Account Code' },
  { key: 'AccountName', label: 'Account Name' },
  { key: 'TrnNo', label: 'Ledger #' },
  { key: 'TrnDate', label: 'Ledger Date' },
  { key: 'Particulars', label: 'Particulars' },
  { key: 'Opening', label: 'Opening' },
  { key: 'Debit', label: 'Debit' },
  { key: 'Credit', label: 'Credit' },
  { key: 'Closing', label: 'Closing' },
]
