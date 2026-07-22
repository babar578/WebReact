/**
 * AJV model — re-exports shared VoucherModel with AJV config (backward compatibility).
 */

import { VOUCHER_REGISTRY } from '../constants/voucherRegistry'
import {
  BASE_CURRENCY_CODE,
  emptyVoucherLine,
  emptyVoucherHeader,
  normalizeVoucherHeader,
  normalizeVoucherLine,
  enrichVoucherLinesFromLookups,
  formatAccountLabel,
  nextLineNumber,
  toMdltSTG_Vr as buildMdltSTG_Vr,
  sumLineAmounts,
  getVoucherRowStatusClass,
  newLineId,
} from './VoucherModel'

const AJV = VOUCHER_REGISTRY.AJV

export const AJV_TT_CODE = AJV.ttCode
export const AJV_VR_NO_DEFAULT = AJV.defaultVrNoF
export { BASE_CURRENCY_CODE, emptyVoucherLine, newLineId }

export function emptyAjvHeader(ctx = {}) {
  return emptyVoucherHeader(AJV, ctx)
}

export function normalizeAjvHeader(raw) {
  return normalizeVoucherHeader(raw, AJV)
}

export {
  normalizeVoucherLine,
  enrichVoucherLinesFromLookups,
  formatAccountLabel,
  nextLineNumber,
  sumLineAmounts,
}

export function toMdltSTG_Vr(header, options) {
  return buildMdltSTG_Vr(header, AJV, options)
}

export function getAjvRowStatusClass(row) {
  return getVoucherRowStatusClass(row)
}
