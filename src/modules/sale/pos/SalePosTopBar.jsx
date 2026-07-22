import { Link } from 'react-router-dom'
import { formatText } from '../../../utils/formatters'

export default function SalePosTopBar({
  shopName,
  storeName,
  userName,
  registerLabel,
  listRoute,
  clock,
}) {
  return (
    <header className="pos-topbar">
      <div className="pos-topbar__brand">
        <span className="pos-topbar__logo">bmSmartX</span>
        <span className="pos-topbar__title">Point of Sale</span>
      </div>

      <div className="pos-topbar__meta">
        {registerLabel && (
          <span className="pos-topbar__chip">
            <span className="pos-topbar__chip-label">Register</span>
            {registerLabel}
          </span>
        )}
        {shopName && (
          <span className="pos-topbar__chip">
            <span className="pos-topbar__chip-label">Shop</span>
            {formatText(shopName)}
          </span>
        )}
        {storeName && (
          <span className="pos-topbar__chip">
            <span className="pos-topbar__chip-label">Store</span>
            {formatText(storeName)}
          </span>
        )}
        {userName && (
          <span className="pos-topbar__chip">
            <span className="pos-topbar__chip-label">Cashier</span>
            {formatText(userName)}
          </span>
        )}
        <span className="pos-topbar__clock">{clock}</span>
      </div>

      <div className="pos-topbar__actions">
        {listRoute && (
          <Link to={listRoute} className="pos-topbar__link">
            Invoice list
          </Link>
        )}
        <Link to="/dashboard" className="pos-topbar__link pos-topbar__link--muted">
          Exit POS
        </Link>
      </div>
    </header>
  )
}
