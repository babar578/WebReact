import { Link } from 'react-router-dom'

export default function QuickActionGrid({ actions }) {
  return (
    <div className="erp-quick">
      {actions.map((action) => (
        <Link key={action.path} to={action.path} className="erp-quick__item" title={action.title || action.label}>
          <span className="erp-quick__label">{action.label}</span>
          {action.hint ? <span className="erp-quick__hint">{action.hint}</span> : null}
        </Link>
      ))}
    </div>
  )
}
