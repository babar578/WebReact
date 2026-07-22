import { VOUCHER_REGISTRY } from '../constants/voucherRegistry'
import { useVoucherList, useVoucher } from './useVoucher'

const AJV = VOUCHER_REGISTRY.AJV

/** @deprecated Use useVoucherList(VOUCHER_REGISTRY.AJV, fyCode) */
export function useAjvList(fyCode) {
  return useVoucherList(AJV, fyCode)
}

/** @deprecated Use useVoucher(VOUCHER_REGISTRY.AJV, vrNo, fyCode) */
export function useAjvVoucher(vrNo, fyCode) {
  return useVoucher(AJV, vrNo, fyCode)
}

export { useVoucherList, useVoucher }
