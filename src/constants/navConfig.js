import { ROUTES } from './routes'
import { VOUCHER_TYPES, getVoucherRoutes } from './voucherRegistry'
import { PURCHASE_TYPES, getPurchaseRoutes } from './purchaseRegistry'
import { SALE_TYPES, getSaleRoutes } from './saleRegistry'
import { REPORT_TYPES, getReportRoutes } from './reportRegistry'
import { INVENTORY_REPORT_TYPES, getInventoryReportRoutes } from './inventoryReportRegistry'
import { INVENTORY_STORE_TYPES, getInventoryStoreRoutes } from './inventoryStoreRegistry'
import { MOBILE_SO_TYPES, getMobileSoRoutes } from './mobileSoRegistry'

/** Quick links shown in the top navbar */
export const NAVBAR_QUICK_LINKS = [
  { label: 'Dashboard', path: ROUTES.DASHBOARD },
  {
    label: 'Accounts',
    path: ROUTES.AJV,
    title: 'Accounts — GL Vouchers',
    module: 'accounts',
  },
  {
    label: 'Purchase',
    path: ROUTES.PURCHASE_HOME,
    title: 'Purchase — Invoices & Returns',
    module: 'purchase',
  },
  {
    label: 'Sale',
    path: ROUTES.SALE_HOME,
    title: 'Sale — Invoices & Returns',
    module: 'sale',
  },
  {
    label: 'Inventory',
    path: getInventoryStoreRoutes('OBN').list,
    title: 'Inventory — Store documents',
    module: 'inventory',
  },
]

/**
 * Module dashboard sidebar entries — always merged into each module group.
 */
export const STATIC_ACCOUNTS_DASHBOARD_ITEM = {
  uName: '',
  mnp: 'Accounts',
  mn: 'Accounts Dashboard',
  md: 'Accounts financial dashboard',
  murl: '/Accounts/AccountDashboard',
  ms: 900,
  mss: 0,
  isEnable: true,
  isVisible: true,
  uid: 'static-accounts-dashboard',
  routePath: ROUTES.DASHBOARD_ACCOUNTS,
}

export const STATIC_PURCHASE_DASHBOARD_ITEM = {
  uName: '',
  mnp: 'Purchase',
  mn: 'Purchase Dashboard',
  md: 'Purchase procurement dashboard',
  murl: '/Dashboard/Purchase',
  ms: 850,
  mss: 0,
  isEnable: true,
  isVisible: true,
  uid: 'static-purchase-dashboard',
  routePath: ROUTES.DASHBOARD_PURCHASE,
}

export const STATIC_SALE_DASHBOARD_ITEM = {
  uName: '',
  mnp: 'Sale',
  mn: 'Sales Dashboard',
  md: 'Sales performance dashboard',
  murl: '/Dashboard/Sales',
  ms: 840,
  mss: 0,
  isEnable: true,
  isVisible: true,
  uid: 'static-sale-dashboard',
  routePath: ROUTES.DASHBOARD_SALES,
}

export const STATIC_INVENTORY_DASHBOARD_ITEM = {
  uName: '',
  mnp: 'Inventory',
  mn: 'Inventory Dashboard',
  md: 'Inventory stock dashboard',
  murl: '/Dashboard/Inventory',
  ms: 810,
  mss: 0,
  isEnable: true,
  isVisible: true,
  uid: 'static-inv-dashboard',
  routePath: ROUTES.DASHBOARD_INVENTORY,
}

/**
 * Static Accounts voucher children — merged when DB menu lacks voucher entries.
 */
export const STATIC_ACCOUNTS_VOUCHER_CHILDREN = [
  STATIC_ACCOUNTS_DASHBOARD_ITEM,
  ...VOUCHER_TYPES.map((v, index) => ({
    uName: '',
    mnp: 'Accounts',
    mn: v.menuLabel,
    md: v.menuDescription,
    murl: v.legacyMenuUrl,
    ms: 900,
    mss: index + 1,
    isEnable: true,
    isVisible: true,
    uid: `static-${v.slug}`,
    routePath: getVoucherRoutes(v.slug).list,
  })),
]

/**
 * Static Accounts report children — merged when DB menu lacks report entries.
 */
export const STATIC_ACCOUNTS_REPORT_CHILDREN = REPORT_TYPES.map((r, index) => ({
  uName: '',
  mnp: 'Accounts',
  mn: r.menuLabel,
  md: r.menuDescription,
  murl: r.legacyMenuUrl,
  ms: 900,
  mss: VOUCHER_TYPES.length + index + 1,
  isEnable: true,
  isVisible: true,
  uid: `static-report-${r.slug}`,
  routePath: getReportRoutes(r.slug).list,
}))

/**
 * Static sidebar group — merged when DB menu lacks Accounts voucher entries.
 */
export const STATIC_ACCOUNTS_VOUCHER_MENU = {
  uName: '',
  mnp: '',
  mn: 'Accounts',
  md: 'Accounts modules',
  murl: '',
  ms: 900,
  mss: 0,
  isEnable: true,
  isVisible: true,
  uid: 'static-accounts',
  routePath: '',
  children: [...STATIC_ACCOUNTS_VOUCHER_CHILDREN, ...STATIC_ACCOUNTS_REPORT_CHILDREN],
}

/** @deprecated Use STATIC_ACCOUNTS_VOUCHER_MENU */
export const STATIC_ACCOUNTS_AJV_MENU = STATIC_ACCOUNTS_VOUCHER_MENU

/**
 * Static sidebar group — Purchase modules when DB menu lacks them.
 */
export const STATIC_INVENTORY_PURCHASE_MENU = {
  uName: '',
  mnp: '',
  mn: 'Purchase',
  md: 'Purchase documents',
  murl: '',
  ms: 850,
  mss: 0,
  isEnable: true,
  isVisible: true,
  uid: 'static-purchase',
  routePath: '',
  children: [
    STATIC_PURCHASE_DASHBOARD_ITEM,
    ...PURCHASE_TYPES.map((p, index) => ({
      uName: '',
      mnp: 'Purchase',
      mn: p.menuLabel,
      md: p.menuDescription,
      murl: p.legacyMenuUrl,
      ms: 850,
      mss: index + 1,
      isEnable: true,
      isVisible: true,
      uid: `static-purchase-${p.pTranType}`,
      routePath: getPurchaseRoutes(p.pTranType).list,
    })),
  ],
}

/**
 * Static sidebar group — Sale modules when DB menu lacks them.
 */
export const STATIC_INVENTORY_SALE_MENU = {
  uName: '',
  mnp: '',
  mn: 'Sale',
  md: 'Sale documents',
  murl: '',
  ms: 840,
  mss: 0,
  isEnable: true,
  isVisible: true,
  uid: 'static-sale',
  routePath: '',
  children: [
    STATIC_SALE_DASHBOARD_ITEM,
    ...SALE_TYPES.map((s, index) => ({
      uName: '',
      mnp: 'Sale',
      mn: s.menuLabel,
      md: s.menuDescription,
      murl: s.legacyMenuUrl,
      ms: 840,
      mss: index + 1,
      isEnable: true,
      isVisible: true,
      uid: `static-sale-${s.pTranType}`,
      routePath: getSaleRoutes(s.pTranType).list,
    })),
  ],
}

/**
 * Static Inventory Store document children — OBN / MIN / STS / GRT.
 */
export const STATIC_INVENTORY_STORE_CHILDREN = [
  STATIC_INVENTORY_DASHBOARD_ITEM,
  ...INVENTORY_STORE_TYPES.map((t, index) => ({
    uName: '',
    mnp: 'Inventory',
    mn: t.menuLabel,
    md: t.menuDescription,
    murl: t.legacyMenuUrl,
    ms: 810,
    mss: index + 1,
    isEnable: true,
    isVisible: true,
    uid: `static-inv-store-${t.pTranType}`,
    routePath: getInventoryStoreRoutes(t.pTranType).list,
  })),
]

/**
 * Static Inventory report children — Item Ledger & Item Trial.
 */
export const STATIC_INVENTORY_REPORT_CHILDREN = INVENTORY_REPORT_TYPES.map((r, index) => ({
  uName: '',
  mnp: 'Inventory',
  mn: r.menuLabel,
  md: r.menuDescription,
  murl: r.legacyMenuUrl,
  ms: 800,
  mss: STATIC_INVENTORY_STORE_CHILDREN.length + index + 1,
  isEnable: true,
  isVisible: true,
  uid: `static-inv-report-${r.slug}`,
  routePath: getInventoryReportRoutes(r.slug).list,
}))

export const STATIC_INVENTORY_REPORTS_MENU = {
  uName: '',
  mnp: '',
  mn: 'Inventory',
  md: 'Inventory modules',
  murl: '',
  ms: 800,
  mss: 0,
  isEnable: true,
  isVisible: true,
  uid: 'static-inventory-reports',
  routePath: '',
  children: [...STATIC_INVENTORY_STORE_CHILDREN, ...STATIC_INVENTORY_REPORT_CHILDREN],
}

/**
 * Static sidebar group — Mobile Sales Order when DB menu lacks it.
 */
export const STATIC_MOBILE_SO_CHILDREN = MOBILE_SO_TYPES.map((t, index) => ({
  uName: '',
  mnp: 'Sale',
  mn: t.menuLabel,
  md: t.menuDescription,
  murl: t.legacyMenuUrl,
  ms: 835,
  mss: index + 1,
  isEnable: true,
  isVisible: true,
  uid: `static-mobile-so-${t.pTranType}`,
  routePath: getMobileSoRoutes(t.pTranType).list,
}))

export const STATIC_MOBILE_SO_MENU = {
  uName: '',
  mnp: '',
  mn: 'Mobile Sales',
  md: 'Mobile application sales orders',
  murl: '',
  ms: 835,
  mss: 0,
  isEnable: true,
  isVisible: true,
  uid: 'static-mobile-so',
  routePath: '',
  children: STATIC_MOBILE_SO_CHILDREN,
}

/**
 * Whether pathname is under any GL voucher module.
 * @param {string} pathname
 */
export function isVoucherRoute(pathname) {
  return VOUCHER_TYPES.some((v) => {
    const base = getVoucherRoutes(v.slug).list
    return pathname === base || pathname.startsWith(`${base}/`)
  })
}

export function isPurchaseRoute(pathname) {
  return PURCHASE_TYPES.some((p) => {
    const base = getPurchaseRoutes(p.pTranType).list
    return pathname === base || pathname.startsWith(`${base}/`)
  })
}

export function isSaleRoute(pathname) {
  return SALE_TYPES.some((s) => {
    const base = getSaleRoutes(s.pTranType).list
    return pathname === base || pathname.startsWith(`${base}/`)
  })
}

export function isReportRoute(pathname) {
  return REPORT_TYPES.some((r) => {
    const base = getReportRoutes(r.slug).list
    return pathname === base || pathname.startsWith(`${base}/`)
  })
}

export function isAccountsRoute(pathname) {
  return (
    isVoucherRoute(pathname) ||
    isReportRoute(pathname) ||
    pathname === ROUTES.DASHBOARD_ACCOUNTS ||
    pathname.startsWith(`${ROUTES.DASHBOARD_ACCOUNTS}/`)
  )
}

export function isPurchaseModuleRoute(pathname) {
  return (
    isPurchaseRoute(pathname) ||
    pathname === ROUTES.DASHBOARD_PURCHASE ||
    pathname.startsWith(`${ROUTES.DASHBOARD_PURCHASE}/`)
  )
}

export function isSaleModuleRoute(pathname) {
  return (
    isSaleRoute(pathname) ||
    pathname === ROUTES.DASHBOARD_SALES ||
    pathname.startsWith(`${ROUTES.DASHBOARD_SALES}/`)
  )
}

export function isInventoryModuleRoute(pathname) {
  return (
    isInventoryStoreRoute(pathname) ||
    isInventoryReportRoute(pathname) ||
    pathname === ROUTES.DASHBOARD_INVENTORY ||
    pathname.startsWith(`${ROUTES.DASHBOARD_INVENTORY}/`)
  )
}

export function isInventoryReportRoute(pathname) {
  return INVENTORY_REPORT_TYPES.some((r) => {
    const base = getInventoryReportRoutes(r.slug).list
    return pathname === base || pathname.startsWith(`${base}/`)
  })
}

export function isInventoryStoreRoute(pathname) {
  return INVENTORY_STORE_TYPES.some((t) => {
    const base = getInventoryStoreRoutes(t.pTranType).list
    return pathname === base || pathname.startsWith(`${base}/`)
  })
}

export function isMobileSoRoute(pathname) {
  return MOBILE_SO_TYPES.some((t) => {
    const base = getMobileSoRoutes(t.pTranType).list
    return pathname === base || pathname.startsWith(`${base}/`)
  })
}

/** @deprecated Use isVoucherRoute */
export const isAjvRoute = isVoucherRoute

/**
 * Module-level tab links for the current pathname (navbar sub-navigation).
 * Dashboard is the first tab inside each functional module.
 * @param {string} pathname
 */
export function resolveModuleNavLinks(pathname) {
  const accountsDash = {
    label: 'Dashboard',
    path: ROUTES.DASHBOARD_ACCOUNTS,
    end: true,
  }
  const purchaseDash = {
    label: 'Dashboard',
    path: ROUTES.DASHBOARD_PURCHASE,
    end: true,
  }
  const salesDash = {
    label: 'Dashboard',
    path: ROUTES.DASHBOARD_SALES,
    end: true,
  }
  const inventoryDash = {
    label: 'Dashboard',
    path: ROUTES.DASHBOARD_INVENTORY,
    end: true,
  }

  if (pathname === ROUTES.DASHBOARD_ACCOUNTS || pathname.startsWith(`${ROUTES.DASHBOARD_ACCOUNTS}/`)) {
    return [
      accountsDash,
      { label: 'Journal (AJV)', path: getVoucherRoutes('ajv').list, end: true },
      { label: 'Trial Balance', path: getReportRoutes('trial-balance').list, end: true },
      { label: 'Account Ledger', path: getReportRoutes('account-ledger').list, end: true },
    ]
  }

  if (pathname === ROUTES.DASHBOARD_PURCHASE || pathname.startsWith(`${ROUTES.DASHBOARD_PURCHASE}/`)) {
    return [
      purchaseDash,
      { label: 'PCH Credit', path: getPurchaseRoutes('PCHCR').list, end: true },
      { label: 'PCH Cash', path: getPurchaseRoutes('PCHCA').list, end: true },
      { label: 'Returns', path: getPurchaseRoutes('PRTCR').list, end: true },
    ]
  }

  if (pathname === ROUTES.DASHBOARD_SALES || pathname.startsWith(`${ROUTES.DASHBOARD_SALES}/`)) {
    return [
      salesDash,
      { label: 'SLE Credit', path: getSaleRoutes('SLECR').list, end: true },
      { label: 'SLE Cash', path: getSaleRoutes('SLECA').list, end: true },
      { label: 'Returns', path: getSaleRoutes('SRTCR').list, end: true },
    ]
  }

  if (pathname === ROUTES.DASHBOARD_INVENTORY || pathname.startsWith(`${ROUTES.DASHBOARD_INVENTORY}/`)) {
    return [
      inventoryDash,
      { label: 'Opening (OBN)', path: getInventoryStoreRoutes('OBN').list, end: true },
      { label: 'Issue (MIN)', path: getInventoryStoreRoutes('MIN').list, end: true },
      { label: 'Transfer (STS)', path: getInventoryStoreRoutes('STS').list, end: true },
      { label: 'GRN (GRT)', path: getInventoryStoreRoutes('GRT').list, end: true },
    ]
  }

  const voucherConfig = VOUCHER_TYPES.find((v) => {
    const base = getVoucherRoutes(v.slug).list
    return pathname === base || pathname.startsWith(`${base}/`)
  })
  if (voucherConfig) {
    const routes = getVoucherRoutes(voucherConfig.slug)
    return [
      accountsDash,
      { label: 'Voucher List', path: routes.list, end: true },
      { label: 'New Voucher', path: routes.create },
    ]
  }

  const purchaseConfig = PURCHASE_TYPES.find((p) => {
    const base = getPurchaseRoutes(p.pTranType).list
    return pathname === base || pathname.startsWith(`${base}/`)
  })
  if (purchaseConfig) {
    const routes = getPurchaseRoutes(purchaseConfig.pTranType)
    return [
      purchaseDash,
      { label: 'Invoice List', path: routes.list, end: true },
      { label: 'New Invoice', path: routes.add },
    ]
  }

  const saleConfig = SALE_TYPES.find((s) => {
    const base = getSaleRoutes(s.pTranType).list
    return pathname === base || pathname.startsWith(`${base}/`)
  })
  if (saleConfig) {
    const routes = getSaleRoutes(saleConfig.pTranType)
    return [
      salesDash,
      { label: 'Invoice List', path: routes.list, end: true },
      { label: 'New Invoice', path: routes.add },
    ]
  }

  const inventoryStoreConfig = INVENTORY_STORE_TYPES.find((t) => {
    const base = getInventoryStoreRoutes(t.pTranType).list
    return pathname === base || pathname.startsWith(`${base}/`)
  })
  if (inventoryStoreConfig) {
    const routes = getInventoryStoreRoutes(inventoryStoreConfig.pTranType)
    return [
      inventoryDash,
      { label: 'Document List', path: routes.list, end: true },
      { label: 'New Document', path: routes.add },
    ]
  }

  const mobileSoConfig = MOBILE_SO_TYPES.find((t) => {
    const base = getMobileSoRoutes(t.pTranType).list
    return pathname === base || pathname.startsWith(`${base}/`)
  })
  if (mobileSoConfig) {
    const routes = getMobileSoRoutes(mobileSoConfig.pTranType)
    return [
      salesDash,
      { label: 'Order List', path: routes.list, end: true },
    ]
  }

  if (isReportRoute(pathname)) {
    return [
      accountsDash,
      ...REPORT_TYPES.map((r) => ({
        label: r.menuLabel,
        path: getReportRoutes(r.slug).list,
        end: true,
      })),
    ]
  }

  if (isInventoryReportRoute(pathname)) {
    return [
      inventoryDash,
      ...INVENTORY_REPORT_TYPES.map((r) => ({
        label: r.menuLabel,
        path: getInventoryReportRoutes(r.slug).list,
        end: true,
      })),
    ]
  }

  return []
}

/**
 * Resolves breadcrumb trail for the current pathname.
 * @param {string} pathname
 */
export function resolveNavbarBreadcrumbs(pathname) {
  const normalized = pathname.replace(/\/$/, '') || '/'

  for (const v of VOUCHER_TYPES) {
    const routes = getVoucherRoutes(v.slug)
    const base = routes.list
    const editPrefix = `${base}/edit/`

    if (normalized.startsWith(editPrefix)) {
      return [
        { label: 'Accounts', path: base },
        { label: v.shortLabel, path: base },
        { label: 'Edit Voucher', path: null },
      ]
    }
    if (normalized === routes.create) {
      return [
        { label: 'Accounts', path: base },
        { label: v.shortLabel, path: base },
        { label: 'New Voucher', path: null },
      ]
    }
    if (normalized === base) {
      return [
        { label: 'Accounts', path: base },
        { label: v.label, path: base },
      ]
    }
  }

  for (const p of PURCHASE_TYPES) {
    const routes = getPurchaseRoutes(p.pTranType)
    const base = routes.list
    const editPrefix = `${base}/edit/`
    const addPrefix = `${base}/add`

    if (normalized.startsWith(editPrefix)) {
      return [
        { label: 'Purchase', path: base },
        { label: p.shortLabel, path: base },
        { label: 'Edit Invoice', path: null },
      ]
    }
    if (normalized === routes.add || normalized.startsWith(`${addPrefix}/`)) {
      return [
        { label: 'Purchase', path: base },
        { label: p.shortLabel, path: base },
        { label: p.isReturn ? 'New Return' : 'New Invoice', path: null },
      ]
    }
    if (normalized === base) {
      return [
        { label: 'Purchase', path: base },
        { label: p.label, path: base },
      ]
    }
  }

  for (const s of SALE_TYPES) {
    const routes = getSaleRoutes(s.pTranType)
    const base = routes.list
    const editPrefix = `${base}/edit/`
    const addPrefix = `${base}/add`

    if (normalized.startsWith(editPrefix)) {
      return [
        { label: 'Sale', path: base },
        { label: s.shortLabel, path: base },
        { label: 'Edit Invoice', path: null },
      ]
    }
    if (normalized === routes.add || normalized.startsWith(`${addPrefix}/`)) {
      return [
        { label: 'Sale', path: base },
        { label: s.shortLabel, path: base },
        { label: s.isReturn ? 'New Return' : 'New Invoice', path: null },
      ]
    }
    if (normalized === base) {
      return [
        { label: 'Sale', path: base },
        { label: s.label, path: base },
      ]
    }
  }

  for (const t of INVENTORY_STORE_TYPES) {
    const routes = getInventoryStoreRoutes(t.pTranType)
    const base = routes.list
    const editPrefix = `${base}/edit/`
    const addPrefix = `${base}/add`

    if (normalized.startsWith(editPrefix)) {
      return [
        { label: 'Inventory', path: base },
        { label: t.shortLabel, path: base },
        { label: 'Edit Document', path: null },
      ]
    }
    if (normalized === routes.add || normalized.startsWith(`${addPrefix}/`)) {
      return [
        { label: 'Inventory', path: base },
        { label: t.shortLabel, path: base },
        { label: 'New Document', path: null },
      ]
    }
    if (normalized === base) {
      return [
        { label: 'Inventory', path: base },
        { label: t.label, path: base },
      ]
    }
  }

  for (const r of REPORT_TYPES) {
    const base = getReportRoutes(r.slug).list
    if (normalized === base) {
      return [
        { label: 'Accounts', path: ROUTES.AJV },
        { label: r.label, path: base },
      ]
    }
  }

  for (const r of INVENTORY_REPORT_TYPES) {
    const base = getInventoryReportRoutes(r.slug).list
    if (normalized === base) {
      return [
        { label: 'Inventory', path: base },
        { label: r.label, path: base },
      ]
    }
  }

  if (normalized === ROUTES.DASHBOARD || normalized.startsWith(`${ROUTES.DASHBOARD}/`)) {
    if (normalized === ROUTES.DASHBOARD_ACCOUNTS) {
      return [
        { label: 'Accounts', path: ROUTES.AJV },
        { label: 'Dashboard', path: ROUTES.DASHBOARD_ACCOUNTS },
      ]
    }
    if (normalized === ROUTES.DASHBOARD_SALES) {
      return [
        { label: 'Sale', path: ROUTES.SALE_HOME },
        { label: 'Dashboard', path: ROUTES.DASHBOARD_SALES },
      ]
    }
    if (normalized === ROUTES.DASHBOARD_PURCHASE) {
      return [
        { label: 'Purchase', path: ROUTES.PURCHASE_HOME },
        { label: 'Dashboard', path: ROUTES.DASHBOARD_PURCHASE },
      ]
    }
    if (normalized === ROUTES.DASHBOARD_INVENTORY) {
      return [
        { label: 'Inventory', path: getInventoryStoreRoutes('OBN').list },
        { label: 'Dashboard', path: ROUTES.DASHBOARD_INVENTORY },
      ]
    }
    return [{ label: 'Dashboard', path: ROUTES.DASHBOARD }]
  }

  return []
}

/**
 * Active state for navbar module tabs.
 */
export function isNavLinkActive(pathname, link) {
  const normalized = pathname.replace(/\/$/, '') || '/'
  const target = link.path.replace(/\/$/, '')
  if (link.end) return normalized === target
  return normalized === target || normalized.startsWith(`${target}/`)
}

/**
 * Active state for top navbar quick links.
 */
export function isQuickLinkActive(pathname, link) {
  if (link.module === 'accounts' || link.path === ROUTES.AJV) {
    return isAccountsRoute(pathname)
  }
  if (link.module === 'purchase') return isPurchaseModuleRoute(pathname)
  if (link.module === 'sale') return isSaleModuleRoute(pathname)
  if (link.module === 'inventory') return isInventoryModuleRoute(pathname)
  if (link.path === ROUTES.DASHBOARD) {
    return pathname === ROUTES.DASHBOARD
  }
  return pathname === link.path || pathname.startsWith(`${link.path}/`)
}
