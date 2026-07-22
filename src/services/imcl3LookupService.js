import { imcl3Service } from './imcl3Service'

/**
 * IMCL3 lookup — cascading child of IMCL2 for IMCL4 item forms.
 *
 * Filter by imcl2Code (and optionally imcl1Code) when parent selection changes.
 *
 * @typedef {{ code: number, name: string, label: string, imcl2Code: number, imcl3Name: string }} Imcl3LookupOption
 */

export const imcl3LookupService = {
  /**
   * @param {{ imcl1Code?: number, imcl2Code?: number }} [filter]
   * @returns {Promise<Imcl3LookupOption[]>}
   */
  async getImcl3Options({ imcl1Code, imcl2Code } = {}) {
    const l1 = Number(imcl1Code) || 0
    const l2 = Number(imcl2Code) || 0
    const rows = await imcl3Service.getAll()

    return rows
      .filter((r) => {
        if (!r.IsActive) return false
        if (l1 && Number(r.IMCL1Code) !== l1) return false
        if (l2 && Number(r.IMCL2Code) !== l2) return false
        return true
      })
      .map((r) => ({
        code: Number(r.IMCL3Code) || 0,
        name: r.IMCL3Name || '',
        imcl3Name: r.IMCL3Name || '',
        imcl2Code: Number(r.IMCL2Code) || 0,
        label: r.IMCL3Name || String(r.IMCL3Code),
      }))
      .sort((a, b) => a.label.localeCompare(b.label))
  },
}
