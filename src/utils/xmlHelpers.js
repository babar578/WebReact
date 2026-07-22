/** Shared .NET DataTable XML helpers — used by voucher and purchase serializers. */

export const XML_ESCAPE_MAP = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;',
}

export function escapeXml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (ch) => XML_ESCAPE_MAP[ch])
}

export function toXmlDate(value) {
  if (!value) return '0001-01-01T00:00:00'
  const str = String(value)
  if (str.includes('T')) return str.slice(0, 19)
  return `${str.slice(0, 10)}T00:00:00`
}

export function toXmlNumber(value) {
  const num = Number(value)
  return Number.isFinite(num) ? num : 0
}

export function toXmlBool(value) {
  return value ? 'true' : 'false'
}

export function buildXmlDataSet(rows, tableName) {
  return `<NewDataSet>${rows.map((inner) => `<${tableName}>${inner}</${tableName}>`).join('')}</NewDataSet>`
}

export function xmlCells(pairs) {
  return pairs.map(([tag, val]) => `<${tag}>${val}</${tag}>`).join('')
}
