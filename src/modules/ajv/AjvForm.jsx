import { VOUCHER_REGISTRY } from '../../constants/voucherRegistry'
import VoucherForm from '../voucher/VoucherForm'

export default function AjvForm({ mode }) {
  return <VoucherForm config={VOUCHER_REGISTRY.AJV} mode={mode} />
}
