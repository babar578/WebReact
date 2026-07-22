import { taxService } from './taxService'

/** Active taxes with valid code for sales/purchase tax dropdowns (IMCL4, etc.). */
export const taxLookupService = {
  /** Map normalized tax rows to dropdown options (no API call). */
  toOptions(taxes = []) {
    return taxes
      .filter((t) => {
        const code = Number(t.TaxCode) || 0
        const active = t.IsActive ?? t.isActive ?? true
        return code > 0 && active !== false
      })
      .map((t) => ({
        code: Number(t.TaxCode) || 0,
        name: t.TaxName || '',
        label: t.TaxName || String(t.TaxCode),
      }))
      .sort((a, b) => a.label.localeCompare(b.label))
  },

  async getTaxOptions() {
    const taxes = await taxService.getTaxes()
    return this.toOptions(taxes)
  },
}
