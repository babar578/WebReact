import {
  getPurchaseByTranType,
  getPurchaseRoutes,
} from './purchaseRegistry'
import { getPurchaseService } from '../services/purchaseService'
import { usePurchase, usePurchaseList } from '../hooks/usePurchase'
import { getSaleByTranType, getSaleRoutes } from './saleRegistry'
import { getSaleService } from '../services/saleService'
import { useSale, useSaleList } from '../hooks/useSale'

/** @typedef {'purchase' | 'sale'} SpModuleKind */

/**
 * Resolve registry, routes, service, and hooks for purchase or sale screens.
 * @param {SpModuleKind} kind
 */
export function getSpModule(kind = 'purchase') {
  if (kind === 'sale') {
    return {
      kind: 'sale',
      getByTranType: getSaleByTranType,
      getRoutes: getSaleRoutes,
      getService: getSaleService,
      useList: useSaleList,
      useDocument: useSale,
      getSourceTranType: (isCash) => (isCash ? 'SLECA' : 'SLECR'),
      labels: {
        party: 'Customer',
        invDate: 'Sale Date',
        refDate: 'Sale Reference Date',
        itemsTab: 'Sale Items Detail',
        saved: 'Sale saved successfully',
        updated: 'Sale updated successfully',
        unknownType: 'sale',
        exportSuffix: 'sale',
        sourcePickerTitle: 'Select source sale',
        sourcePickerEmpty: 'No posted and locked sale invoices found for this type.',
        sourcePickerHint: 'Select a posted, locked sale invoice to create a return.',
        loadSourceError: 'Failed to load source sale',
        loadSourceInvoicesError: 'Failed to load source invoices',
      },
    }
  }

  return {
    kind: 'purchase',
    getByTranType: getPurchaseByTranType,
    getRoutes: getPurchaseRoutes,
    getService: getPurchaseService,
    useList: usePurchaseList,
    useDocument: usePurchase,
    getSourceTranType: (isCash) => (isCash ? 'PCHCA' : 'PCHCR'),
    labels: {
      party: 'Supplier',
      invDate: 'Purchase Date',
      refDate: 'Purchase Reference Date',
      itemsTab: 'Purchase Items Detail',
      saved: 'Purchase saved successfully',
      updated: 'Purchase updated successfully',
      unknownType: 'purchase',
      exportSuffix: 'purchase',
      sourcePickerTitle: 'Select source purchase',
      sourcePickerEmpty: 'No posted and locked purchase invoices found for this type.',
      sourcePickerHint: 'Select a posted, locked purchase invoice to create a return.',
      loadSourceError: 'Failed to load source purchase',
      loadSourceInvoicesError: 'Failed to load source invoices',
    },
  }
}
