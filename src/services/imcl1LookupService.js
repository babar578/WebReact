import { imcl1Service } from './imcl1Service'
import { formatImcl1OptionLabel } from '../modules/imcl/imclAbbrUtils'

/**
 * IMCL1 lookup — cascading parent dropdown for IMCL2/3/4 forms.
 * Value: imcL1Code | Display: code + " - " + name
 */

export const imcl1LookupService = {
  async getImcl1Options() {
    const rows = await imcl1Service.getAll()

    return rows
      .filter((r) => r.IsActive)
      .map((r) => ({
        code: Number(r.IMCL1Code) || 0,
        name: r.IMCL1Name || '',
        label: formatImcl1OptionLabel(r),
      }))
      .sort((a, b) => a.label.localeCompare(b.label))
  },
}
