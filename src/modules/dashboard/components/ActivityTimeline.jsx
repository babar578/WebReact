import { formatDate, formatText } from '../../../utils/formatters'
import { formatMoney } from '../utils/format'

export default function ActivityTimeline({ items }) {
  if (!items?.length) {
    return <div className="erp-empty">No recent activity in this financial year.</div>
  }

  return (
    <ol className="erp-timeline">
      {items.map((item) => (
        <li key={item.id} className="erp-timeline__item">
          <span className={`erp-timeline__badge erp-timeline__badge--${(item.module || 'doc').toLowerCase()}`}>
            {item.type || item.module}
          </span>
          <div className="erp-timeline__body">
            <div className="erp-timeline__title">
              {formatText(item.ref)} · {formatText(item.party)}
            </div>
            <div className="erp-timeline__meta">
              {formatDate(item.date)} · {item.status} · {formatMoney(item.amount, { compact: true })}
            </div>
          </div>
        </li>
      ))}
    </ol>
  )
}
