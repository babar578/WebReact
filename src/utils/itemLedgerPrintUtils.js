import { formatLedgerDate, formatLedgerAmount } from './accountLedgerPrintUtils'

export { formatLedgerDate as formatItemReportDate, formatLedgerAmount as formatItemQty }

export function isOpeningItemRow(row) {
  const v = row?.IsOP
  return v === true || v === 1 || String(v).toUpperCase() === 'TRUE'
}

export function buildItemLedgerParticulars(row) {
  const remarks = String(row.Remarks || '').trim()
  if (isOpeningItemRow(row)) return remarks || 'Opening Balance'

  const parts = []
  if (remarks) parts.push(remarks)
  const docNoF = row.DocNoF || ''
  const docDate = formatLedgerDate(row.DocDate)
  if (docNoF) {
    parts.push(docDate ? `${docNoF} » ${docDate}` : docNoF)
  }
  return parts.join('\n') || '—'
}

function parseTime(value) {
  if (!value) return 0
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? 0 : d.getTime()
}

export function sortItemLedgerRows(rows) {
  return [...(rows || [])].sort((a, b) => {
    const opA = isOpeningItemRow(a) ? 1 : 0
    const opB = isOpeningItemRow(b) ? 1 : 0
    if (opA !== opB) return opB - opA
    const da = String(a.TrnDate || '')
    const db = String(b.TrnDate || '')
    if (da !== db) return da.localeCompare(db)
    return parseTime(a.ETime) - parseTime(b.ETime)
  })
}

export function groupItemLedgerRows(rows) {
  const map = new Map()
  ;(rows || []).forEach((row) => {
    const key = row.IMCL4CodeU || String(row.IMCL4Code) || 'unknown'
    if (!map.has(key)) map.set(key, [])
    map.get(key).push(row)
  })

  return [...map.entries()].map(([key, groupRows]) => ({
    key,
    header: groupRows[0] || {},
    rows: sortItemLedgerRows(groupRows),
  }))
}

export function sumItemLedgerGroupAmounts(rows) {
  return (rows || []).reduce(
    (acc, row) => ({
      amtOPBase: acc.amtOPBase + (Number(row.AmtOPBase) || 0),
      amtRBase: acc.amtRBase + (Number(row.AmtRBase) || 0),
      amtIBase: acc.amtIBase + (Number(row.AmtIBase) || 0),
    }),
    { amtOPBase: 0, amtRBase: 0, amtIBase: 0 }
  )
}

export function buildItemReportDateSubtitle(criteria) {
  const from = formatLedgerDate(criteria?.DateFrom)
  const to = formatLedgerDate(criteria?.DateTo)
  return from && to ? `From ${from} To ${to}` : ''
}
