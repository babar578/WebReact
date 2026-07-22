import { matchesPurchaseType } from '../constants/purchaseRegistry'
import { createSpService } from './spService'

/**
 * Factory — one service per purchase transaction type.
 * @param {import('../constants/purchaseRegistry').PurchaseTypeConfig} config
 */
export function createPurchaseService(config) {
  const service = createSpService(config, {
    matchesType: matchesPurchaseType,
    documentLabel: 'purchase',
  })
  return {
    ...service,
    /** @deprecated use loadSourceInvoice */
    loadSourcePurchase(...args) {
      return service.loadSourceInvoice(...args)
    },
  }
}

const serviceCache = new Map()

/**
 * @param {import('../constants/purchaseRegistry').PurchaseTypeConfig} config
 */
export function getPurchaseService(config) {
  const key = config.pTranType
  if (!serviceCache.has(key)) {
    serviceCache.set(key, createPurchaseService(config))
  }
  return serviceCache.get(key)
}
