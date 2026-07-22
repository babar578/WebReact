import { formatText } from '../../../utils/formatters'
import { buildTrialBalanceSubtitle } from '../../../utils/trialBalancePrintUtils'
import TrialBalanceBodyView from './TrialBalanceBodyView'

/**
 * Trial Balance print — rpt_TG_Trl.repx layout (flat account list + grand totals).
 */
export default function TrialBalancePrintView({
  title = 'Trial Balance',
  criteria,
  accountName,
  rows,
  companyName = '',
}) {
  const subtitle = buildTrialBalanceSubtitle(criteria)

  return (
    <div
      id="trial-balance-print"
      className="trb-print-rpt"
      data-print-title={title || 'Trial Balance'}
    >
      <header className="trb-print-rpt__page-header">
        <div className="trb-print-rpt__header-top">
          <div className="trb-print-rpt__header-brand">
            <div className="trb-print-rpt__logo-slot" aria-hidden />
            <div className="trb-print-rpt__titles">
              <h1 className="trb-print-rpt__main-title">{title}</h1>
              {subtitle && <p className="trb-print-rpt__sub-title">{subtitle}</p>}
              {accountName && <p className="trb-print-rpt__account-filter">{accountName}</p>}
            </div>
          </div>
          {companyName && (
            <div className="trb-print-rpt__header-right">
              <div className="trb-print-rpt__company">{formatText(companyName, '')}</div>
            </div>
          )}
        </div>
        <hr className="trb-print-rpt__rule" />
      </header>

      <TrialBalanceBodyView rows={rows} showSignatures />

      <footer className="trb-print-rpt__page-footer">
        <span>Karsal ERP</span>
        <span>Print Time: {new Date().toLocaleString()}</span>
      </footer>
    </div>
  )
}
