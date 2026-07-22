/**
 * Tax Type lookup service — abstraction for the Tax Type dropdown.
 *
 * Current implementation returns static options. When a Tax Type API is
 * available, replace getTaxTypes() here without changing TaxFormFields.
 *
 * @typedef {{ value: string, label: string }} TaxTypeOption
 */

const DEFAULT_TAX_TYPES = [
  { value: 'Sales Tax', label: 'Sales Tax' },
  { value: 'Purchase Tax', label: 'Purchase Tax' },
  { value: 'VAT', label: 'VAT' },
  { value: 'GST', label: 'GST' },
  { value: 'Withholding Tax', label: 'Withholding Tax' },
]

export const taxTypeLookupService = {
  /**
   * @returns {Promise<TaxTypeOption[]>}
   */
  async getTaxTypes() {
    return DEFAULT_TAX_TYPES
  },
}
