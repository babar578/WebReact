import { formatBoolean, formatText } from '../../../utils/formatters'
import { printHtmlDocument } from '../../../utils/reportPrint'
import ReportPageHeader from './ReportPageHeader'

/**
 * COA listing print — reuse loaded grid data (GLCL1–4).
 */
export default function CoaListingPrintView({ title, columns, rows }) {
  return (
    <div id="coa-listing-print" data-print-title={title || 'Chart of Accounts'}>
      <ReportPageHeader title={title || 'Chart of Accounts'} />

      <table className="report-print-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {(rows || []).map((row, idx) => (
            <tr key={row.id || idx}>
              {columns.map((col) => {
                let value = row[col.key]
                if (col.key === 'IsActive' || typeof value === 'boolean') {
                  value = formatBoolean(value)
                }
                return <td key={col.key}>{formatText(value)}</td>
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/**
 * Print COA listing from in-memory grid rows.
 * @param {{ title: string, columns: {key:string,label:string}[], rows: object[] }} options
 */
export function printCoaListing({ title, columns, rows }) {
  const cols = columns.map((c) => `<th>${c.label}</th>`).join('')
  const bodyRows = (rows || [])
    .map((row) => {
      const cells = columns
        .map((col) => {
          let v = row[col.key]
          if (col.key === 'IsActive') v = v ? 'Yes' : 'No'
          return `<td>${String(v ?? '').replace(/</g, '&lt;')}</td>`
        })
        .join('')
      return `<tr>${cells}</tr>`
    })
    .join('')

  const html = `
    <h1>${String(title || '').replace(/</g, '&lt;')}</h1>
    <table><thead><tr>${cols}</tr></thead><tbody>${bodyRows}</tbody></table>
  `
  printHtmlDocument(title, html)
}
