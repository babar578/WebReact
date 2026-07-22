import { formatDate, formatNumber, formatText } from '../../../utils/formatters'
import { formatMoney } from '../utils/format'

export default function DashTable({
  columns,
  rows,
  empty = 'No records for the selected period.',
  maxHeight = 320,
}) {
  if (!rows?.length) {
    return <div className="erp-empty">{empty}</div>
  }

  return (
    <div className="erp-table-wrap" style={{ maxHeight }}>
      <table className="erp-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key} className={col.align === 'right' ? 'is-right' : undefined}>
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, idx) => (
            <tr key={row.id || row.key || idx}>
              {columns.map((col) => {
                const raw = row[col.key]
                let display = raw
                if (col.type === 'money') display = formatMoney(raw, { compact: col.compact !== false })
                else if (col.type === 'number') display = formatNumber(raw)
                else if (col.type === 'date') display = formatDate(raw)
                else display = formatText(raw)
                if (col.render) display = col.render(raw, row)
                return (
                  <td key={col.key} className={col.align === 'right' ? 'is-right' : undefined}>
                    {display}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
