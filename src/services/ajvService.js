import { VOUCHER_REGISTRY } from '../constants/voucherRegistry'
import { getVoucherService } from './voucherService'
import {
  emptyVoucherHeader,
  normalizeVoucherHeader,
  normalizeVoucherLine,
} from '../models/VoucherModel'

const config = VOUCHER_REGISTRY.AJV
const service = getVoucherService(config)

/**
 * AJV service — delegates to shared voucherService (TTCode AJV).
 */
export const ajvService = {
  getAjvHeaders: (fyCode) => service.getHeaders(fyCode),
  getVoucherDetails: (vrNo) => service.getVoucherDetails(vrNo),
  getAjvByVrNo: (vrNo, fyCode) => service.getByVrNo(vrNo, fyCode),
  saveAjv: (header, lines, opts) => service.save(header, lines, opts),
  create: (header, lines, auditUser, fyCode) => service.create(header, lines, auditUser, fyCode),
  update: (header, lines, auditUser, fyCode) => service.update(header, lines, auditUser, fyCode),
}

export function emptyAjvHeader(ctx) {
  return emptyVoucherHeader(config, ctx)
}

export function normalizeAjvHeader(raw) {
  return normalizeVoucherHeader(raw, config)
}

export { normalizeVoucherLine }
