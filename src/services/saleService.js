import { matchesSaleType } from '../constants/saleRegistry'
import { createSpService } from './spService'

const serviceCache = new Map()

/**
 * @param {import('../constants/saleRegistry').SaleTypeConfig} config
 */
export function createSaleService(config) {
  return createSpService(config, {
    matchesType: matchesSaleType,
    documentLabel: 'sale',
  })
}

/**
 * @param {import('../constants/saleRegistry').SaleTypeConfig} config
 */
export function getSaleService(config) {
  const key = config.pTranType
  if (!serviceCache.has(key)) {
    serviceCache.set(key, createSaleService(config))
  }
  return serviceCache.get(key)
}
