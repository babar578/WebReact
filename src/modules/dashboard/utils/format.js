/** Dashboard display formatters */

export function formatMoney(value, { compact = false, digits = 0 } = {}) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '—'
  if (compact) {
    const abs = Math.abs(num)
    if (abs >= 1_000_000_000) return `${(num / 1_000_000_000).toFixed(1)}B`
    if (abs >= 1_000_000) return `${(num / 1_000_000).toFixed(1)}M`
    if (abs >= 1_000) return `${(num / 1_000).toFixed(1)}K`
  }
  return num.toLocaleString(undefined, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits || (compact ? 0 : 0),
  })
}

export function formatPct(value, digits = 1) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '—'
  return `${num.toFixed(digits)}%`
}

export function formatQty(value) {
  const num = Number(value)
  if (!Number.isFinite(num)) return '—'
  return num.toLocaleString(undefined, { maximumFractionDigits: 2 })
}

export function toDateKey(value) {
  if (!value) return ''
  const str = String(value)
  return str.length >= 10 ? str.slice(0, 10) : str
}

export function startOfWeek(dateStr) {
  const d = new Date(`${toDateKey(dateStr)}T00:00:00`)
  if (Number.isNaN(d.getTime())) return ''
  const day = d.getDay()
  const diff = day === 0 ? -6 : 1 - day
  d.setDate(d.getDate() + diff)
  return d.toISOString().slice(0, 10)
}

export function monthKey(dateStr) {
  const key = toDateKey(dateStr)
  return key ? key.slice(0, 7) : ''
}

export function todayKey() {
  return new Date().toISOString().slice(0, 10)
}

export function addDays(dateStr, days) {
  const d = new Date(`${toDateKey(dateStr)}T00:00:00`)
  d.setDate(d.getDate() + days)
  return d.toISOString().slice(0, 10)
}

export function isSameDay(a, b) {
  return toDateKey(a) === toDateKey(b)
}

export function inRange(dateStr, from, to) {
  const d = toDateKey(dateStr)
  if (!d) return false
  if (from && d < from) return false
  if (to && d > to) return false
  return true
}
