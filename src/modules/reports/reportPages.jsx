import AccountLedgerReport from './AccountLedgerReport'
import TrialBalanceReport from './TrialBalanceReport'
import ItemLedgerReport from './ItemLedgerReport'
import ItemTrialReport from './ItemTrialReport'

export function AccountLedgerReportPage() {
  return <AccountLedgerReport />
}

export function TrialBalanceReportPage() {
  return <TrialBalanceReport />
}

export function ItemLedgerReportPage() {
  return <ItemLedgerReport />
}

export function ItemTrialReportPage() {
  return <ItemTrialReport />
}

export { REPORT_TYPES } from '../../constants/reportRegistry'
export { INVENTORY_REPORT_TYPES } from '../../constants/inventoryReportRegistry'
