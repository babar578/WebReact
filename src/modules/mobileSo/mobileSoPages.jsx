import MobileSoList from './MobileSoList'
import MobileSoDetail from './MobileSoDetail'
import GiftPassDetail from './GiftPassDetail'
import { MOBILE_SO_TYPES } from '../../constants/mobileSoRegistry'

export { MOBILE_SO_TYPES }
export { MobileSoList, MobileSoDetail, GiftPassDetail }

export function MobileSoListPage() {
  return <MobileSoList />
}

export function MobileSoDetailPage() {
  return <MobileSoDetail />
}

export function GiftPassDetailPage() {
  return <GiftPassDetail />
}
