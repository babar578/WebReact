/**
 * Client-side grid export helpers (CSV / Excel-compatible TSV).
 */

function escapeCsvCell(value) {
  const str = value === null || value === undefined ? '' : String(value)
  if (/[",\n\r]/.test(str)) return `"${str.replace(/"/g, '""')}"`
  return str
}

/**
 * @param {string} filename
 * @param {string[][]} rows — first row = headers
 * @param {string} [mime]
 */
function downloadRows(filename, rows, mime = 'text/csv;charset=utf-8;') {
  const content = rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n')
  const blob = new Blob(['\uFEFF', content], { type: mime })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}

/**
 * @param {string} filename
 * @param {{ key: string, label: string }[]} columns
 * @param {object[]} data
 */
export function exportToCsv(filename, columns, data) {
  const headers = columns.map((c) => c.label)
  const body = data.map((row) => columns.map((c) => row[c.key] ?? ''))
  downloadRows(filename.endsWith('.csv') ? filename : `${filename}.csv`, [headers, ...body])
}

/**
 * Excel opens tab-separated UTF-8 files saved as .xls
 * @param {string} filename
 * @param {{ key: string, label: string }[]} columns
 * @param {object[]} data
 */
export function exportToExcel(filename, columns, data) {
  const headers = columns.map((c) => c.label)
  const body = data.map((row) => columns.map((c) => row[c.key] ?? ''))
  const content = [headers, ...body].map((row) => row.map(escapeCsvCell).join('\t')).join('\r\n')
  const blob = new Blob(['\uFEFF', content], { type: 'application/vnd.ms-excel;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename.endsWith('.xls') ? filename : `${filename}.xls`
  link.click()
  URL.revokeObjectURL(url)
}
