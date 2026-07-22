import { VOUCHER_REGISTRY } from '../../constants/voucherRegistry'
import VoucherList from '../voucher/VoucherList'

export default function AjvList() {
  return <VoucherList config={VOUCHER_REGISTRY.AJV} />
}
