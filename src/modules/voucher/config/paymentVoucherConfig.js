/** Payment / receipt voucher types — shared two-section layout (IsVHL top line + grid). */

export const PAYMENT_VOUCHER_TTCODES = ['BPV', 'BRV', 'CPV', 'CRV']

/**
 * @param {string} ttCode
 * @returns {boolean}
 */
export function isPaymentVoucherType(ttCode) {
  return PAYMENT_VOUCHER_TTCODES.includes(String(ttCode || '').toUpperCase())
}

/**
 * @param {string} ttCode
 * @returns {{
 *   ttCode: string,
 *   headerAccountGlcl3Type: 'BANK' | 'CASH',
 *   userAmountField: 'AmtDR' | 'AmtCR',
 *   syntheticAmountField: 'AmtCR' | 'AmtDR',
 *   amountEntry: 'debit' | 'credit',
 *   showDebitColumn: boolean,
 *   showCreditColumn: boolean,
 *   amountValidationMessage: string,
 *   headerAccountLabel: string,
 * }}
 */
export function getPaymentVoucherConfig(ttCode) {
  const code = String(ttCode || '').toUpperCase()
  const isBank = code.startsWith('B')
  const isPayment = code.endsWith('PV')

  return {
    ttCode: code,
    headerAccountGlcl3Type: isBank ? 'BANK' : 'CASH',
    userAmountField: isPayment ? 'AmtDR' : 'AmtCR',
    syntheticAmountField: isPayment ? 'AmtCR' : 'AmtDR',
    amountEntry: isPayment ? 'debit' : 'credit',
    showDebitColumn: isPayment,
    showCreditColumn: !isPayment,
    amountValidationMessage: isPayment
      ? 'Debit amount should be greater than 0'
      : 'Credit amount should be greater than 0',
    headerAccountLabel: isBank ? 'Bank Account' : 'Cash Account',
  }
}
