import { formatText } from '../../../utils/formatters'
import { formatLedgerDate } from '../../../utils/accountLedgerPrintUtils'
import AccountLedgerGroupedView from './AccountLedgerGroupedView'

/**
 * Account Ledger print — rpt_TG_Lgr.repx layout (grouped by KeyFld).
 */
export default function AccountLedgerPrintView({
  title = 'Account Ledger',
  criteria,
  accountName,
  rows,
  companyName = '',
}) {
  const dateFrom = formatLedgerDate(criteria?.DateFrom)
  const dateTo = formatLedgerDate(criteria?.DateTo)
  const subtitle = dateFrom && dateTo ? `From ${dateFrom} To ${dateTo}` : ''

  return (
    <div
      id="account-ledger-print"
      className="ledger-print-rpt"
      data-print-title={title || 'Account Ledger'}
    >
      <header className="ledger-print-rpt__page-header">
        {companyName && (
          <div className="ledger-print-rpt__company">{formatText(companyName, '')}</div>
        )}
        <h1 className="ledger-print-rpt__main-title">{title}</h1>
        {subtitle && <p className="ledger-print-rpt__sub-title">{subtitle}</p>}
        {accountName && <p className="ledger-print-rpt__account-filter">{accountName}</p>}
        <hr className="ledger-print-rpt__rule" />
      </header>

      <AccountLedgerGroupedView rows={rows} showSignatures />

      <footer className="ledger-print-rpt__page-footer">
        <span>Karsal ERP</span>
        <span>Print Time: {new Date().toLocaleString()}</span>
      </footer>
    </div>
  )
}
