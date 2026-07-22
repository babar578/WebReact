import PurchaseList from '../purchase/PurchaseList'
import PurchaseForm from '../purchase/PurchaseForm'
import SalePos from './SalePos'

export function SaleListPage() {
  return <PurchaseList moduleKind="sale" />
}

export function SaleFormCreatePage() {
  return <PurchaseForm mode="create" moduleKind="sale" />
}

export function SaleFormCreateFromSourcePage() {
  return <PurchaseForm mode="create" moduleKind="sale" />
}

export function SaleFormEditPage() {
  return <PurchaseForm mode="edit" moduleKind="sale" />
}

export function SalePosPage() {
  return <SalePos />
}
