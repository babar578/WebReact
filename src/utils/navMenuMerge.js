import { ROUTES } from '../constants/routes'
import {
  STATIC_ACCOUNTS_VOUCHER_MENU,
  STATIC_ACCOUNTS_VOUCHER_CHILDREN,
  STATIC_ACCOUNTS_REPORT_CHILDREN,
  STATIC_ACCOUNTS_DASHBOARD_ITEM,
  STATIC_PURCHASE_DASHBOARD_ITEM,
  STATIC_SALE_DASHBOARD_ITEM,
  STATIC_INVENTORY_DASHBOARD_ITEM,
  STATIC_INVENTORY_PURCHASE_MENU,
  STATIC_INVENTORY_SALE_MENU,
  STATIC_INVENTORY_STORE_CHILDREN,
  STATIC_INVENTORY_REPORT_CHILDREN,
  STATIC_INVENTORY_REPORTS_MENU,
  STATIC_MOBILE_SO_MENU,
  STATIC_MOBILE_SO_CHILDREN,
} from '../constants/navConfig'
import { VOUCHER_TYPES, getVoucherRoutes } from '../constants/voucherRegistry'
import { PURCHASE_TYPES, getPurchaseRoutes } from '../constants/purchaseRegistry'
import { SALE_TYPES, getSaleRoutes } from '../constants/saleRegistry'
import { REPORT_TYPES, getReportRoutes } from '../constants/reportRegistry'
import { INVENTORY_REPORT_TYPES, getInventoryReportRoutes } from '../constants/inventoryReportRegistry'
import { INVENTORY_STORE_TYPES, getInventoryStoreRoutes } from '../constants/inventoryStoreRegistry'
import { MOBILE_SO_TYPES, getMobileSoRoutes } from '../constants/mobileSoRegistry'
import { flattenMenuTree } from '../models/MenuItem'

/**
 * Returns true if the menu tree already includes any GL voucher module.
 * @param {import('../models/MenuItem').MenuTreeNode[]} menuTree
 */
export function menuTreeHasVouchers(menuTree) {
  const flat = flattenMenuTree(menuTree || [])
  return flat.some((item) => {
    const path = item.routePath || ''
    const url = (item.murl || '').toLowerCase()
    const name = (item.mn || '').toLowerCase()
    return VOUCHER_TYPES.some((v) => {
      const list = getVoucherRoutes(v.slug).list
      return (
        path === list ||
        path.startsWith(`${list}/`) ||
        url.includes(v.slug) ||
        url.includes(v.ttCode.toLowerCase()) ||
        name.startsWith(v.ttCode.toLowerCase())
      )
    })
  })
}

export function menuTreeHasPurchase(menuTree) {
  const flat = flattenMenuTree(menuTree || [])
  return flat.some((item) => {
    const path = item.routePath || ''
    const url = (item.murl || '').toLowerCase()
    return PURCHASE_TYPES.some((p) => {
      const list = getPurchaseRoutes(p.pTranType).list
      return (
        path === list ||
        path.startsWith(`${list}/`) ||
        url.includes(p.pTranType.toLowerCase()) ||
        url.includes('pgpurchasegrid')
      )
    })
  })
}

export function menuTreeHasSale(menuTree) {
  const flat = flattenMenuTree(menuTree || [])
  return flat.some((item) => {
    const path = item.routePath || ''
    const url = (item.murl || '').toLowerCase()
    const name = (item.mn || '').toLowerCase()
    return SALE_TYPES.some((s) => {
      const list = getSaleRoutes(s.pTranType).list
      return (
        path === list ||
        path.startsWith(`${list}/`) ||
        url.includes(s.pTranType.toLowerCase()) ||
        url.includes('pgsalegrid') ||
        name.startsWith(s.ttCode.toLowerCase())
      )
    })
  })
}

/** @deprecated Use menuTreeHasVouchers */
export const menuTreeHasAjv = menuTreeHasVouchers

export function menuTreeHasReports(menuTree) {
  const flat = flattenMenuTree(menuTree || [])
  return flat.some((item) => {
    const path = item.routePath || ''
    const url = (item.murl || '').toLowerCase()
    const name = (item.mn || '').toLowerCase()
    return REPORT_TYPES.some((r) => {
      const list = getReportRoutes(r.slug).list
      return (
        path === list ||
        path.startsWith(`${list}/`) ||
        url.includes('ledger') ||
        url.includes('trail') ||
        url.includes('trial') ||
        url.includes('stpaccount') ||
        url.includes(r.slug) ||
        name.includes(r.menuLabel.toLowerCase()) ||
        (r.slug === 'account-ledger' &&
          (name.includes('account ledger') || name === 'ledger')) ||
        (r.slug === 'trial-balance' &&
          (name.includes('trial balance') || name.includes('trail balance')))
      )
    })
  })
}

function dedupeMenuChildren(children) {
  const seen = new Set()
  return children.filter((item) => {
    const key =
      item.uid ||
      item.routePath ||
      `${item.mn}|${item.murl}` ||
      item.mn
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

function mergeIntoAccountsGroup(tree, childrenToAdd) {
  if (!childrenToAdd.length) return tree

  const next = [...tree]
  const accountsIndex = next.findIndex(
    (item) => item.mn?.trim().toLowerCase() === 'accounts'
  )

  if (accountsIndex >= 0) {
    const parent = next[accountsIndex]
    const children = dedupeMenuChildren([
      ...(parent.children || []),
      ...childrenToAdd,
    ]).sort((a, b) => a.mss - b.mss || a.mn.localeCompare(b.mn))
    next[accountsIndex] = { ...parent, children }
    return next
  }

  return [
    ...next,
    {
      ...STATIC_ACCOUNTS_VOUCHER_MENU,
      children: dedupeMenuChildren(childrenToAdd).sort(
        (a, b) => a.mss - b.mss || a.mn.localeCompare(b.mn)
      ),
    },
  ].sort((a, b) => a.ms - b.ms || a.mn.localeCompare(b.mn))
}

function mergeIntoInventoryGroup(tree, childrenToAdd) {
  if (!childrenToAdd.length) return tree

  const next = [...tree]
  const inventoryIndex = next.findIndex(
    (item) => item.mn?.trim().toLowerCase() === 'inventory'
  )

  if (inventoryIndex >= 0) {
    const parent = next[inventoryIndex]
    const children = dedupeMenuChildren([
      ...(parent.children || []),
      ...childrenToAdd,
    ]).sort((a, b) => a.mss - b.mss || a.mn.localeCompare(b.mn))
    next[inventoryIndex] = { ...parent, children }
    return next
  }

  return [
    ...next,
    {
      ...STATIC_INVENTORY_REPORTS_MENU,
      children: dedupeMenuChildren(childrenToAdd).sort(
        (a, b) => a.mss - b.mss || a.mn.localeCompare(b.mn)
      ),
    },
  ].sort((a, b) => a.ms - b.ms || a.mn.localeCompare(b.mn))
}

export function menuTreeHasInventoryReports(menuTree) {
  const flat = flattenMenuTree(menuTree || [])
  return flat.some((item) => {
    const path = item.routePath || ''
    const url = (item.murl || '').toLowerCase()
    const name = (item.mn || '').toLowerCase()
    return INVENTORY_REPORT_TYPES.some((r) => {
      const list = getInventoryReportRoutes(r.slug).list
      return (
        path === list ||
        path.startsWith(`${list}/`) ||
        url.includes('stpinventory') ||
        url.includes('itemledger') ||
        url.includes('itemtrail') ||
        url.includes(r.slug) ||
        name.includes(r.menuLabel.toLowerCase()) ||
        (r.slug === 'item-ledger' && name.includes('item ledger')) ||
        (r.slug === 'item-trial' &&
          (name.includes('item trial') || name.includes('item trail')))
      )
    })
  })
}

export function menuTreeHasInventoryStore(menuTree) {
  const flat = flattenMenuTree(menuTree || [])
  return flat.some((item) => {
    const path = item.routePath || ''
    const url = (item.murl || '').toLowerCase()
    return INVENTORY_STORE_TYPES.some((t) => {
      const list = getInventoryStoreRoutes(t.pTranType).list
      return (
        path === list ||
        path.startsWith(`${list}/`) ||
        url.includes(`pginventorygrid/${t.pTranType.toLowerCase()}`) ||
        url.includes(`tsti_ids/${t.pTranType.toLowerCase()}`)
      )
    })
  })
}

export function menuTreeHasMobileSo(menuTree) {
  const flat = flattenMenuTree(menuTree || [])
  return flat.some((item) => {
    const path = item.routePath || ''
    const url = (item.murl || '').toLowerCase()
    const name = (item.mn || '').toLowerCase()
    return MOBILE_SO_TYPES.some((t) => {
      const list = getMobileSoRoutes(t.pTranType).list
      return (
        path === list ||
        path.startsWith(`${list}/`) ||
        url.includes('pgsalesordergrid') ||
        url.includes('tti_so') ||
        name.includes('mobile sales') ||
        name.includes(t.ttCode.toLowerCase())
      )
    })
  })
}

/**
 * Merges static Accounts › voucher children when not already in the DB menu.
 * @param {import('../models/MenuItem').MenuTreeNode[]} menuTree
 */
export function mergeStaticNavItems(menuTree) {
  let tree = Array.isArray(menuTree) ? [...menuTree] : []

  const accountsChildrenToAdd = []
  if (!menuTreeHasVouchers(tree)) {
    accountsChildrenToAdd.push(...STATIC_ACCOUNTS_VOUCHER_CHILDREN)
  }
  if (!menuTreeHasReports(tree)) {
    accountsChildrenToAdd.push(...STATIC_ACCOUNTS_REPORT_CHILDREN)
  }
  if (accountsChildrenToAdd.length) {
    tree = mergeIntoAccountsGroup(tree, accountsChildrenToAdd)
  }

  const inventoryChildrenToAdd = []
  if (!menuTreeHasInventoryStore(tree)) {
    inventoryChildrenToAdd.push(...STATIC_INVENTORY_STORE_CHILDREN)
  }
  if (!menuTreeHasInventoryReports(tree)) {
    inventoryChildrenToAdd.push(...STATIC_INVENTORY_REPORT_CHILDREN)
  }
  if (inventoryChildrenToAdd.length) {
    tree = mergeIntoInventoryGroup(tree, inventoryChildrenToAdd)
  }

  if (!menuTreeHasPurchase(tree)) {
    const purchaseIndex = tree.findIndex(
      (item) => item.mn?.trim().toLowerCase() === 'purchase'
    )

    if (purchaseIndex >= 0) {
      const parent = tree[purchaseIndex]
      const children = [...(parent.children || []), ...STATIC_INVENTORY_PURCHASE_MENU.children].sort(
        (a, b) => a.mss - b.mss || a.mn.localeCompare(b.mn)
      )
      tree[purchaseIndex] = { ...parent, children }
    } else {
      tree = [...tree, STATIC_INVENTORY_PURCHASE_MENU].sort(
        (a, b) => a.ms - b.ms || a.mn.localeCompare(b.mn)
      )
    }
  }

  if (!menuTreeHasSale(tree)) {
    const saleIndex = tree.findIndex((item) => item.mn?.trim().toLowerCase() === 'sale')

    if (saleIndex >= 0) {
      const parent = tree[saleIndex]
      const children = [...(parent.children || []), ...STATIC_INVENTORY_SALE_MENU.children].sort(
        (a, b) => a.mss - b.mss || a.mn.localeCompare(b.mn)
      )
      tree[saleIndex] = { ...parent, children }
    } else {
      tree = [...tree, STATIC_INVENTORY_SALE_MENU].sort(
        (a, b) => a.ms - b.ms || a.mn.localeCompare(b.mn)
      )
    }
  }

  if (!menuTreeHasMobileSo(tree)) {
    const saleIndex = tree.findIndex((item) => item.mn?.trim().toLowerCase() === 'sale')
    if (saleIndex >= 0) {
      const parent = tree[saleIndex]
      const children = dedupeMenuChildren([
        ...(parent.children || []),
        ...STATIC_MOBILE_SO_CHILDREN,
      ]).sort((a, b) => a.mss - b.mss || a.mn.localeCompare(b.mn))
      tree[saleIndex] = { ...parent, children }
    } else {
      tree = [...tree, STATIC_MOBILE_SO_MENU].sort(
        (a, b) => a.ms - b.ms || a.mn.localeCompare(b.mn)
      )
    }
  }

  tree = ensureModuleDashboard(tree, 'accounts', STATIC_ACCOUNTS_DASHBOARD_ITEM, mergeIntoAccountsGroup)
  tree = ensureModuleDashboard(tree, 'purchase', STATIC_PURCHASE_DASHBOARD_ITEM, mergeIntoNamedGroup)
  tree = ensureModuleDashboard(tree, 'sale', STATIC_SALE_DASHBOARD_ITEM, mergeIntoNamedGroup)
  tree = ensureModuleDashboard(tree, 'inventory', STATIC_INVENTORY_DASHBOARD_ITEM, mergeIntoInventoryGroup)

  return tree
}

function menuHasRoute(menuTree, routePath) {
  return flattenMenuTree(menuTree || []).some((item) => item.routePath === routePath)
}

function mergeIntoNamedGroup(tree, parentName, childrenToAdd) {
  const index = tree.findIndex((item) => item.mn?.trim().toLowerCase() === parentName)
  if (index < 0) {
    return [
      ...tree,
      {
        uName: '',
        mnp: '',
        mn: parentName.charAt(0).toUpperCase() + parentName.slice(1),
        md: `${parentName} modules`,
        murl: '',
        ms: parentName === 'purchase' ? 850 : 840,
        mss: 0,
        isEnable: true,
        isVisible: true,
        uid: `static-${parentName}-wrap`,
        routePath: '',
        children: childrenToAdd,
      },
    ].sort((a, b) => a.ms - b.ms || a.mn.localeCompare(b.mn))
  }

  const parent = tree[index]
  const children = dedupeMenuChildren([...(parent.children || []), ...childrenToAdd]).sort(
    (a, b) => a.mss - b.mss || a.mn.localeCompare(b.mn)
  )
  const next = [...tree]
  next[index] = { ...parent, children }
  return next
}

function ensureModuleDashboard(tree, parentName, dashboardItem, merger) {
  if (menuHasRoute(tree, dashboardItem.routePath)) return tree
  if (merger === mergeIntoNamedGroup) {
    return mergeIntoNamedGroup(tree, parentName, [dashboardItem])
  }
  return merger(tree, [dashboardItem])
}
