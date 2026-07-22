import { Link } from 'react-router-dom'
import { getSaleRoutes } from '../../constants/saleRegistry'
import Button from '../../components/common/Button'

/**
 * Temporary landing page until Sale list/form screens are implemented.
 * Nav and menu routes point here so sidebar / navbar links work.
 */
export default function SalePlaceholder({ config, mode = 'list' }) {
  const routes = getSaleRoutes(config.pTranType)
  const modeLabel =
    mode === 'list'
      ? 'List'
      : mode === 'edit'
        ? 'Edit'
        : config.isReturn
          ? 'Return'
          : 'Add'

  return (
    <div className="page page--ajv">
      <header className="page__header page__header--row">
        <div>
          <h1>
            {config.ttCode} — {config.label} — {modeLabel}
          </h1>
        </div>
        <Link to={routes.list}>
          <Button variant="ghost">← Back to list</Button>
        </Link>
      </header>

      <div className="placeholder-card">
        <h2>Sale module — screens in progress</h2>
        <p>
          Navigation for <strong>{config.menuLabel}</strong> is connected. List and form screens
          will reuse the same architecture as Purchase (tSTG_SP APIs, AJV-style grid).
        </p>
        <p className="placeholder-card__path">
          Route: <code>{routes.list}</code>
        </p>
        <Link to="/dashboard" className="btn btn--ghost">
          Dashboard
        </Link>
      </div>
    </div>
  )
}
