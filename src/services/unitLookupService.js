import { unitService } from './unitService'

/** Active units with valid code for lookup dropdowns (IMCL4, etc.). */
export const unitLookupService = {
  /** Map normalized unit rows to dropdown options (no API call). */
  toOptions(units = []) {
    return units
      .filter((u) => {
        const code = Number(u.UnitCode) || 0
        const active = u.IsActive ?? u.isActive ?? true
        return code > 0 && active !== false
      })
      .map((u) => ({
        code: Number(u.UnitCode) || 0,
        name: u.UnitName || '',
        label: u.UnitName || String(u.UnitCode),
      }))
      .sort((a, b) => a.label.localeCompare(b.label))
  },

  async getUnitOptions() {
    const units = await unitService.getUnits()
    return this.toOptions(units)
  },
}
