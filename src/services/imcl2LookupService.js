import { imcl2Service } from './imcl2Service'

/**
 * IMCL2 lookup — cascading child of IMCL1 for IMCL3/4 forms.
 *
 * Filter by imcl1Code when parent selection changes (cascading dropdown logic).
 *
 * @typedef {{ code: number, name: string, label: string, imcl1Code: number, imcl2Name: string }} Imcl2LookupOption
 */

export const imcl2LookupService = {
  /**
   * @param {{ imcl1Code?: number }} [filter]
   * @returns {Promise<Imcl2LookupOption[]>}
   */
  async getImcl2Options({ imcl1Code } = {}) {
    const parentCode = Number(imcl1Code) || 0
    const rows = await imcl2Service.getAll()

    return rows
      .filter((r) => r.IsActive && (!parentCode || Number(r.IMCL1Code) === parentCode))
      .map((r) => ({
        code: Number(r.IMCL2Code) || 0,
        name: r.IMCL2Name || '',
        imcl2Name: r.IMCL2Name || '',
        imcl1Code: Number(r.IMCL1Code) || 0,
        label: r.IMCL2Name || String(r.IMCL2Code),
      }))
      .sort((a, b) => a.label.localeCompare(b.label))
  },

  /** Resolve IMCL1 display for grid rows */
  formatParentLabel(row) {
    if (row.IMCL1NameXX) return row.IMCL1NameXX
    if (row.IMCL1Name) return `${row.IMCL1Code ?? ''} - ${row.IMCL1Name}`
    return row.IMCL1Name || ''
  },
}
