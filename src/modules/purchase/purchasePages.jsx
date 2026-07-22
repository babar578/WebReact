import PurchaseList from './PurchaseList'
import PurchaseForm from './PurchaseForm'
import PurchaseAdmin from './PurchaseAdmin'
import { PURCHASE_TYPES } from '../../constants/purchaseRegistry'

export { PURCHASE_TYPES }
export { PurchaseList, PurchaseForm }

export function PurchaseListPage() {
  return <PurchaseList />
}

export function PurchaseFormCreatePage() {
  return <PurchaseForm mode="create" />
}

export function PurchaseFormCreateFromSourcePage() {
  return <PurchaseForm mode="create" />
}

export function PurchaseFormEditPage() {
  return <PurchaseForm mode="edit" />
}

export function PurchaseAdminPage() {
  return <PurchaseAdmin />
}
