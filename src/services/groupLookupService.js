import { groupService } from './groupService'

/**
 * Group lookup — reusable dropdown options for IMCL3/4 and other modules.
 * Source: GET GettSC_IMGroupAsync (active groups with valid code).
 */

export const groupLookupService = {
  /** Map normalized group rows to dropdown options (no API call). */
  toOptions(groups = []) {
    return groups
      .filter((g) => {
        const code = Number(g.GroupCode) || 0
        const active = g.IsActive ?? g.isActive ?? true
        return code > 0 && active !== false
      })
      .map((g) => ({
        code: Number(g.GroupCode) || 0,
        name: g.GroupName || '',
        label: g.GroupName || String(g.GroupCode),
      }))
      .sort((a, b) => a.label.localeCompare(b.label))
  },

  async getGroupOptions() {
    const groups = await groupService.getGroups()
    return this.toOptions(groups)
  },
}
