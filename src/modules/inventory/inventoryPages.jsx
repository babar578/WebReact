import InventoryList from './InventoryList'
import InventoryForm from './InventoryForm'
import { INVENTORY_STORE_TYPES } from '../../constants/inventoryStoreRegistry'

export { INVENTORY_STORE_TYPES }
export { InventoryList, InventoryForm }

export function InventoryListPage() {
  return <InventoryList />
}

export function InventoryFormCreatePage() {
  return <InventoryForm mode="create" />
}

export function InventoryFormCreateFromSourcePage() {
  return <InventoryForm mode="create" />
}

export function InventoryFormEditPage() {
  return <InventoryForm mode="edit" />
}
