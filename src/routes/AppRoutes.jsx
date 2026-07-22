import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes, useParams } from 'react-router-dom'
import { AuthProvider } from '../context/AuthContext'
import { ToastProvider } from '../context/ToastContext'
import { ROUTES } from '../constants/routes'
import ProtectedRoute, { PublicRoute } from './ProtectedRoute'
import AuthLayout from '../layouts/AuthLayout'
import DashboardLayout from '../layouts/DashboardLayout'
import LoginPage from '../pages/LoginPage'
import DashboardPage from '../pages/DashboardPage'
import UserListPage from '../pages/users/UserListPage'
import UserFormPage from '../pages/users/UserFormPage'
import UserDetailPage from '../pages/users/UserDetailPage'
import ModulePlaceholderPage from '../pages/ModulePlaceholderPage'
import CurrencyList from '../modules/currency/CurrencyList'
import CurrencyForm from '../modules/currency/CurrencyForm'
import CurrencyDetails from '../modules/currency/CurrencyDetails'
import DepartmentList from '../modules/departments/DepartmentList'
import DepartmentForm from '../modules/departments/DepartmentForm'
import DepartmentDetails from '../modules/departments/DepartmentDetails'
import Glcl1List from '../modules/glcl/Glcl1List'
import Glcl2List from '../modules/glcl/Glcl2List'
import Glcl3List from '../modules/glcl/Glcl3List'
import Glcl4List from '../modules/glcl/Glcl4List'
import CoaTypedCategoryList from '../modules/glcl/CoaTypedCategoryList'
import CoaTypedAccountsList from '../modules/glcl/CoaTypedAccountsList'
import CoaItemRateScreen from '../modules/glcl/CoaItemRateScreen'
import EmployeeList from '../modules/employees/EmployeeList'
import EmployeeForm from '../modules/employees/EmployeeForm'
import EmployeeDetails from '../modules/employees/EmployeeDetails'
import StoreList from '../modules/stores/StoreList'
import StoreForm from '../modules/stores/StoreForm'
import StoreDetails from '../modules/stores/StoreDetails'
import UnitList from '../modules/units/UnitList'
import UnitForm from '../modules/units/UnitForm'
import UnitDetails from '../modules/units/UnitDetails'
import TypeList from '../modules/types/TypeList'
import TypeForm from '../modules/types/TypeForm'
import TypeDetails from '../modules/types/TypeDetails'
import GroupList from '../modules/groups/GroupList'
import GroupForm from '../modules/groups/GroupForm'
import GroupDetails from '../modules/groups/GroupDetails'
import GradeList from '../modules/grades/GradeList'
import GradeForm from '../modules/grades/GradeForm'
import GradeDetails from '../modules/grades/GradeDetails'
import TaxList from '../modules/taxes/TaxList'
import TaxForm from '../modules/taxes/TaxForm'
import TaxDetails from '../modules/taxes/TaxDetails'
import ShopList from '../modules/shops/ShopList'
import ShopForm from '../modules/shops/ShopForm'
import ShopDetails from '../modules/shops/ShopDetails'
import ShopParameterList from '../modules/shopParameters/ShopParameterList'
import ShopParameterForm from '../modules/shopParameters/ShopParameterForm'
import ShopParameterDetails from '../modules/shopParameters/ShopParameterDetails'
import Imcl1List from '../modules/imcl/Imcl1List'
import Imcl1Form from '../modules/imcl/Imcl1Form'
import Imcl1Details from '../modules/imcl/Imcl1Details'
import Imcl2List from '../modules/imcl/Imcl2List'
import Imcl2Form from '../modules/imcl/Imcl2Form'
import Imcl2Details from '../modules/imcl/Imcl2Details'
import Imcl3List from '../modules/imcl/Imcl3List'
import Imcl3Form from '../modules/imcl/Imcl3Form'
import Imcl3Details from '../modules/imcl/Imcl3Details'
import Imcl4List from '../modules/imcl/Imcl4List'
import Imcl4Form from '../modules/imcl/Imcl4Form'
import Imcl4Details from '../modules/imcl/Imcl4Details'
import AjvList from '../modules/ajv/AjvList'
import {
  BpvListPage,
  BpvFormCreatePage,
  BpvFormEditPage,
  BrvListPage,
  BrvFormCreatePage,
  BrvFormEditPage,
  CpvListPage,
  CpvFormCreatePage,
  CpvFormEditPage,
  CrvListPage,
  CrvFormCreatePage,
  CrvFormEditPage,
  OjvListPage,
  OjvFormCreatePage,
  OjvFormEditPage,
} from '../modules/voucher/voucherPages'
import AjvForm from '../modules/ajv/AjvForm'
import { getVoucherRoutes } from '../constants/voucherRegistry'
import {
  PurchaseListPage,
  PurchaseFormCreatePage,
  PurchaseFormCreateFromSourcePage,
  PurchaseFormEditPage,
  PurchaseAdminPage,
} from '../modules/purchase/purchasePages'
import {
  SaleListPage,
  SaleFormCreatePage,
  SaleFormCreateFromSourcePage,
  SaleFormEditPage,
  SalePosPage,
} from '../modules/sale/salePages'
import {
  InventoryListPage,
  InventoryFormCreatePage,
  InventoryFormCreateFromSourcePage,
  InventoryFormEditPage,
} from '../modules/inventory/inventoryPages'
import {
  MobileSoListPage,
  MobileSoDetailPage,
  GiftPassDetailPage,
} from '../modules/mobileSo/mobileSoPages'
import {
  AccountLedgerReportPage,
  TrialBalanceReportPage,
  ItemLedgerReportPage,
  ItemTrialReportPage,
} from '../modules/reports/reportPages'

const AccountsDashboard = lazy(() => import('../modules/dashboard/AccountsDashboard'))
const SalesDashboard = lazy(() => import('../modules/dashboard/SalesDashboard'))
const PurchaseDashboard = lazy(() => import('../modules/dashboard/PurchaseDashboard'))
const InventoryDashboard = lazy(() => import('../modules/dashboard/InventoryDashboard'))

function DashSuspense({ children }) {
  return <Suspense fallback={<div className="page">Loading dashboard…</div>}>{children}</Suspense>
}

/** Redirect old `/accounts/:slug/:vrNo/edit` URLs to `/accounts/:slug/edit/:vrNo` */
function VoucherEditLegacyRedirect({ slug }) {
  const { vrNo } = useParams()
  return <Navigate to={getVoucherRoutes(slug).edit(vrNo)} replace />
}

/**
 * Central route configuration.
 * Static routes cover implemented modules; /module/* catches unmapped menu URLs.
 */
export default function AppRoutes() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
        <Routes>
          {/* Public auth routes */}
          <Route element={<PublicRoute />}>
            <Route element={<AuthLayout />}>
              <Route path={ROUTES.LOGIN} element={<LoginPage />} />
            </Route>
          </Route>

          {/* Protected app routes */}
          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path={ROUTES.DASHBOARD} element={<DashboardPage />} />
              <Route
                path={ROUTES.DASHBOARD_ACCOUNTS}
                element={
                  <DashSuspense>
                    <AccountsDashboard />
                  </DashSuspense>
                }
              />
              <Route
                path={ROUTES.DASHBOARD_SALES}
                element={
                  <DashSuspense>
                    <SalesDashboard />
                  </DashSuspense>
                }
              />
              <Route
                path={ROUTES.DASHBOARD_PURCHASE}
                element={
                  <DashSuspense>
                    <PurchaseDashboard />
                  </DashSuspense>
                }
              />
              <Route
                path={ROUTES.DASHBOARD_INVENTORY}
                element={
                  <DashSuspense>
                    <InventoryDashboard />
                  </DashSuspense>
                }
              />
              <Route path={ROUTES.USERS} element={<UserListPage />} />
              <Route path={ROUTES.USER_CREATE} element={<UserFormPage mode="create" />} />
              <Route path={ROUTES.USER_EDIT} element={<UserFormPage mode="edit" />} />
              <Route path={ROUTES.USER_DETAIL} element={<UserDetailPage />} />
              <Route path={ROUTES.CURRENCIES} element={<CurrencyList />} />
              <Route path={ROUTES.CURRENCY_CREATE} element={<CurrencyForm mode="create" />} />
              <Route path={ROUTES.CURRENCY_EDIT} element={<CurrencyForm mode="edit" />} />
              <Route path={ROUTES.CURRENCY_VIEW} element={<CurrencyDetails />} />
              <Route path={ROUTES.DEPARTMENTS} element={<DepartmentList />} />
              <Route path={ROUTES.DEPARTMENT_CREATE} element={<DepartmentForm mode="create" />} />
              <Route path={ROUTES.DEPARTMENT_EDIT} element={<DepartmentForm mode="edit" />} />
              <Route path={ROUTES.DEPARTMENT_VIEW} element={<DepartmentDetails />} />
              <Route path={ROUTES.EMPLOYEES} element={<EmployeeList />} />
              <Route path={ROUTES.EMPLOYEE_CREATE} element={<EmployeeForm mode="create" />} />
              <Route path={ROUTES.EMPLOYEE_EDIT} element={<EmployeeForm mode="edit" />} />
              <Route path={ROUTES.EMPLOYEE_VIEW} element={<EmployeeDetails />} />
              <Route path={ROUTES.STORES} element={<StoreList />} />
              <Route path={ROUTES.STORE_CREATE} element={<StoreForm mode="create" />} />
              <Route path={ROUTES.STORE_EDIT} element={<StoreForm mode="edit" />} />
              <Route path={ROUTES.STORE_VIEW} element={<StoreDetails />} />
              <Route path={ROUTES.UNITS} element={<UnitList />} />
              <Route path={ROUTES.UNIT_CREATE} element={<UnitForm mode="create" />} />
              <Route path={ROUTES.UNIT_EDIT} element={<UnitForm mode="edit" />} />
              <Route path={ROUTES.UNIT_VIEW} element={<UnitDetails />} />
              <Route path={ROUTES.TYPES} element={<TypeList />} />
              <Route path={ROUTES.TYPE_CREATE} element={<TypeForm mode="create" />} />
              <Route path={ROUTES.TYPE_EDIT} element={<TypeForm mode="edit" />} />
              <Route path={ROUTES.TYPE_VIEW} element={<TypeDetails />} />
              <Route path={ROUTES.GROUPS} element={<GroupList />} />
              <Route path={ROUTES.GROUP_CREATE} element={<GroupForm mode="create" />} />
              <Route path={ROUTES.GROUP_EDIT} element={<GroupForm mode="edit" />} />
              <Route path={ROUTES.GROUP_VIEW} element={<GroupDetails />} />
              <Route path={ROUTES.GRADES} element={<GradeList />} />
              <Route path={ROUTES.GRADE_CREATE} element={<GradeForm mode="create" />} />
              <Route path={ROUTES.GRADE_EDIT} element={<GradeForm mode="edit" />} />
              <Route path={ROUTES.GRADE_VIEW} element={<GradeDetails />} />
              <Route path={ROUTES.TAXES} element={<TaxList />} />
              <Route path={ROUTES.TAX_CREATE} element={<TaxForm mode="create" />} />
              <Route path={ROUTES.TAX_EDIT} element={<TaxForm mode="edit" />} />
              <Route path={ROUTES.TAX_VIEW} element={<TaxDetails />} />
              <Route path={ROUTES.SHOPS} element={<ShopList />} />
              <Route path={ROUTES.SHOP_CREATE} element={<ShopForm mode="create" />} />
              <Route path={ROUTES.SHOP_EDIT} element={<ShopForm mode="edit" />} />
              <Route path={ROUTES.SHOP_VIEW} element={<ShopDetails />} />
              {/* Nested shop-parameter routes — avoids RR7 sibling :paramSlug vs :paramSlug/new matching issues */}
              <Route path="/shop-parameters/:paramSlug">
                <Route index element={<ShopParameterList />} />
                <Route path="new" element={<ShopParameterForm mode="create" />} />
                <Route path="edit/:id" element={<ShopParameterForm mode="edit" />} />
                <Route path="view/:id" element={<ShopParameterDetails />} />
              </Route>
              <Route path={ROUTES.GLCL1} element={<Glcl1List />} />
              <Route path={ROUTES.GLCL2} element={<Glcl2List />} />
              <Route path={ROUTES.GLCL3} element={<Glcl3List />} />
              <Route path={ROUTES.GLCL4} element={<Glcl4List />} />
              {/* Typed COA party screens — must stay after level-* so RR ranks static paths first */}
              <Route path={ROUTES.COA_ITEM_RATES} element={<CoaItemRateScreen />} />
              <Route path="/setups/coa/:accountSlug">
                <Route index element={<CoaTypedCategoryList />} />
                <Route path=":glcl3Code/accounts" element={<CoaTypedAccountsList />} />
              </Route>
              <Route path={ROUTES.IMCL1} element={<Imcl1List />} />
              <Route path={ROUTES.IMCL1_CREATE} element={<Imcl1Form mode="create" />} />
              <Route path={ROUTES.IMCL1_EDIT} element={<Imcl1Form mode="edit" />} />
              <Route path={ROUTES.IMCL1_VIEW} element={<Imcl1Details />} />
              <Route path={ROUTES.IMCL2} element={<Imcl2List />} />
              <Route path={ROUTES.IMCL2_CREATE} element={<Imcl2Form mode="create" />} />
              <Route path={ROUTES.IMCL2_EDIT} element={<Imcl2Form mode="edit" />} />
              <Route path={ROUTES.IMCL2_VIEW} element={<Imcl2Details />} />
              <Route path={ROUTES.IMCL3} element={<Imcl3List />} />
              <Route path={ROUTES.IMCL3_CREATE} element={<Imcl3Form mode="create" />} />
              <Route path={ROUTES.IMCL3_EDIT} element={<Imcl3Form mode="edit" />} />
              <Route path={ROUTES.IMCL3_VIEW} element={<Imcl3Details />} />
              <Route path={ROUTES.IMCL4} element={<Imcl4List />} />
              <Route path={ROUTES.IMCL4_CREATE} element={<Imcl4Form mode="create" />} />
              <Route path={ROUTES.IMCL4_EDIT} element={<Imcl4Form mode="edit" />} />
              <Route path={ROUTES.IMCL4_VIEW} element={<Imcl4Details />} />
              <Route path={ROUTES.AJV_CREATE} element={<AjvForm mode="create" />} />
              <Route path={ROUTES.AJV_EDIT} element={<AjvForm mode="edit" />} />
              <Route
                path={ROUTES.AJV_EDIT_LEGACY}
                element={<VoucherEditLegacyRedirect slug="ajv" />}
              />
              <Route path={ROUTES.AJV} element={<AjvList />} />
              <Route path={getVoucherRoutes('bpv').create} element={<BpvFormCreatePage />} />
              <Route path={getVoucherRoutes('bpv').editPattern} element={<BpvFormEditPage />} />
              <Route
                path={getVoucherRoutes('bpv').editLegacy}
                element={<VoucherEditLegacyRedirect slug="bpv" />}
              />
              <Route path={getVoucherRoutes('bpv').list} element={<BpvListPage />} />
              <Route path={getVoucherRoutes('brv').create} element={<BrvFormCreatePage />} />
              <Route path={getVoucherRoutes('brv').editPattern} element={<BrvFormEditPage />} />
              <Route
                path={getVoucherRoutes('brv').editLegacy}
                element={<VoucherEditLegacyRedirect slug="brv" />}
              />
              <Route path={getVoucherRoutes('brv').list} element={<BrvListPage />} />
              <Route path={getVoucherRoutes('cpv').create} element={<CpvFormCreatePage />} />
              <Route path={getVoucherRoutes('cpv').editPattern} element={<CpvFormEditPage />} />
              <Route
                path={getVoucherRoutes('cpv').editLegacy}
                element={<VoucherEditLegacyRedirect slug="cpv" />}
              />
              <Route path={getVoucherRoutes('cpv').list} element={<CpvListPage />} />
              <Route path={getVoucherRoutes('crv').create} element={<CrvFormCreatePage />} />
              <Route path={getVoucherRoutes('crv').editPattern} element={<CrvFormEditPage />} />
              <Route
                path={getVoucherRoutes('crv').editLegacy}
                element={<VoucherEditLegacyRedirect slug="crv" />}
              />
              <Route path={getVoucherRoutes('crv').list} element={<CrvListPage />} />
              <Route path={getVoucherRoutes('ojv').create} element={<OjvFormCreatePage />} />
              <Route path={getVoucherRoutes('ojv').editPattern} element={<OjvFormEditPage />} />
              <Route
                path={getVoucherRoutes('ojv').editLegacy}
                element={<VoucherEditLegacyRedirect slug="ojv" />}
              />
              <Route path={getVoucherRoutes('ojv').list} element={<OjvListPage />} />
              <Route path={ROUTES.PURCHASE_EDIT} element={<PurchaseFormEditPage />} />
              <Route path={ROUTES.PURCHASE_ADMIN} element={<PurchaseAdminPage />} />
              <Route
                path={ROUTES.PURCHASE_CREATE_FROM_SOURCE}
                element={<PurchaseFormCreateFromSourcePage />}
              />
              <Route path={ROUTES.PURCHASE_CREATE} element={<PurchaseFormCreatePage />} />
              <Route path={ROUTES.PURCHASE} element={<PurchaseListPage />} />
              <Route path={ROUTES.SALE_EDIT} element={<SaleFormEditPage />} />
              <Route path={ROUTES.SALE_POS} element={<SalePosPage />} />
              <Route
                path={ROUTES.SALE_CREATE_FROM_SOURCE}
                element={<SaleFormCreateFromSourcePage />}
              />
              <Route path={ROUTES.SALE_CREATE} element={<SaleFormCreatePage />} />
              <Route path={ROUTES.SALE} element={<SaleListPage />} />
              <Route path={ROUTES.INVENTORY_STORE_EDIT} element={<InventoryFormEditPage />} />
              <Route
                path={ROUTES.INVENTORY_STORE_CREATE_FROM_SOURCE}
                element={<InventoryFormCreateFromSourcePage />}
              />
              <Route path={ROUTES.INVENTORY_STORE_CREATE} element={<InventoryFormCreatePage />} />
              <Route path={ROUTES.INVENTORY_STORE} element={<InventoryListPage />} />
              <Route path={ROUTES.MOBILE_SO_GIFT_PASS_VIEW} element={<GiftPassDetailPage />} />
              <Route path={ROUTES.MOBILE_SO_DETAIL} element={<MobileSoDetailPage />} />
              <Route path={ROUTES.MOBILE_SO} element={<MobileSoListPage />} />
              <Route path={ROUTES.ACCOUNT_LEDGER_REPORT} element={<AccountLedgerReportPage />} />
              <Route path={ROUTES.TRIAL_BALANCE_REPORT} element={<TrialBalanceReportPage />} />
              <Route path={ROUTES.ITEM_LEDGER_REPORT} element={<ItemLedgerReportPage />} />
              <Route path={ROUTES.ITEM_TRIAL_REPORT} element={<ItemTrialReportPage />} />
              <Route path={ROUTES.MODULE} element={<ModulePlaceholderPage />} />
            </Route>
          </Route>

          {/* Default redirect */}
          <Route path="/" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
          <Route path="*" element={<Navigate to={ROUTES.DASHBOARD} replace />} />
        </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
