import { typeService } from './typeService'

/** Active types with valid code for lookup dropdowns (IMCL4, etc.). */
export const typeLookupService = {
  /** Map normalized type rows to dropdown options (no API call). */
  toOptions(types = []) {
    return types
      .filter((t) => {
        const code = Number(t.TypeCode) || 0
        const active = t.IsActive ?? t.isActive ?? true
        return code > 0 && active !== false
      })
      .map((t) => ({
        code: Number(t.TypeCode) || 0,
        name: t.TypeName || '',
        label: t.TypeName || String(t.TypeCode),
      }))
      .sort((a, b) => a.label.localeCompare(b.label))
  },

  async getTypeOptions() {
    const types = await typeService.getTypes()
    return this.toOptions(types)
  },
}
