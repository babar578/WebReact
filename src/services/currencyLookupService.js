import { ajvLookupService } from './ajvLookupService'

/**
 * @deprecated Use ajvLookupService.getCurrencies() — kept for other modules.
 */
export const currencyLookupService = {
  getCurrencyOptions: () => ajvLookupService.getCurrencies(),
}
