import { VOUCHER_REGISTRY, VOUCHER_TYPES } from '../../constants/voucherRegistry'
import { isPaymentVoucherType } from './config/paymentVoucherConfig'
import VoucherList from './VoucherList'
import VoucherForm from './VoucherForm'
import PaymentReceiptVoucherForm from './PaymentReceiptVoucherForm'

/** @param {keyof typeof VOUCHER_REGISTRY} ttCode */
function listPage(ttCode) {
  const config = VOUCHER_REGISTRY[ttCode]
  return function VoucherListPage() {
    return <VoucherList config={config} />
  }
}

/** @param {keyof typeof VOUCHER_REGISTRY} ttCode */
function formPage(ttCode, mode) {
  const config = VOUCHER_REGISTRY[ttCode]
  return function VoucherFormPage() {
    if (isPaymentVoucherType(ttCode)) {
      return <PaymentReceiptVoucherForm config={config} mode={mode} />
    }
    return <VoucherForm config={config} mode={mode} />
  }
}

export const AjvListPage = listPage('AJV')
export const AjvFormCreatePage = formPage('AJV', 'create')
export const AjvFormEditPage = formPage('AJV', 'edit')

export const BpvListPage = listPage('BPV')
export const BpvFormCreatePage = formPage('BPV', 'create')
export const BpvFormEditPage = formPage('BPV', 'edit')

export const BrvListPage = listPage('BRV')
export const BrvFormCreatePage = formPage('BRV', 'create')
export const BrvFormEditPage = formPage('BRV', 'edit')

export const CpvListPage = listPage('CPV')
export const CpvFormCreatePage = formPage('CPV', 'create')
export const CpvFormEditPage = formPage('CPV', 'edit')

export const CrvListPage = listPage('CRV')
export const CrvFormCreatePage = formPage('CRV', 'create')
export const CrvFormEditPage = formPage('CRV', 'edit')

export const OjvListPage = listPage('OJV')
export const OjvFormCreatePage = formPage('OJV', 'create')
export const OjvFormEditPage = formPage('OJV', 'edit')

export { VOUCHER_TYPES }
