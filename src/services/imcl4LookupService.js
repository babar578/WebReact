import { groupLookupService } from './groupLookupService'
import { unitLookupService } from './unitLookupService'
import { typeLookupService } from './typeLookupService'
import { taxLookupService } from './taxLookupService'
import { shopLookupService } from './shopLookupService'

const EMPTY_LOOKUPS = {
  groups: [],
  units: [],
  types: [],
  taxes: [],
  stores: [],
}

/**
 * Load all IMCL4 setup lookups in parallel.
 * Uses allSettled so one failing API does not clear the other dropdowns.
 */
export async function loadImcl4LookupOptions() {
  const results = await Promise.allSettled([
    groupLookupService.getGroupOptions(),
    unitLookupService.getUnitOptions(),
    typeLookupService.getTypeOptions(),
    taxLookupService.getTaxOptions(),
    shopLookupService.getStoreOptions(),
  ])

  return {
    groups: results[0].status === 'fulfilled' ? results[0].value : [],
    units: results[1].status === 'fulfilled' ? results[1].value : [],
    types: results[2].status === 'fulfilled' ? results[2].value : [],
    taxes: results[3].status === 'fulfilled' ? results[3].value : [],
    stores: results[4].status === 'fulfilled' ? results[4].value : [],
  }
}

/** Build lookup options from already-loaded setup list rows (no extra API calls). */
export function buildImcl4LookupOptionsFromRows({
  groups = [],
  units = [],
  types = [],
  taxes = [],
  shops = [],
} = {}) {
  return {
    groups: groupLookupService.toOptions(groups),
    units: unitLookupService.toOptions(units),
    types: typeLookupService.toOptions(types),
    taxes: taxLookupService.toOptions(taxes),
    stores: shopLookupService.toOptions(shops),
  }
}

export { EMPTY_LOOKUPS }
