/**
 * Display helpers for user-facing labels.
 */

/** Renders boolean flags as readable Yes/No badges */
export const formatBoolean = (value) => (value ? 'Yes' : 'No')

/** Safely display empty API string fields */
export const formatText = (value, fallback = '—') =>
  value !== null && value !== undefined && String(value).trim() !== ''
    ? String(value)
    : fallback

/** Format numeric values for grid/detail display */
export const formatNumber = (value, fallback = '—') => {
  if (value === null || value === undefined || value === '') return fallback
  const num = Number(value)
  return Number.isNaN(num) ? fallback : num.toLocaleString(undefined, { maximumFractionDigits: 6 })
}

/** Format API date/datetime as locale date string */
export const formatDate = (value, fallback = '—') => {
  if (!value) return fallback
  const str = String(value)
  const date = str.length >= 10 ? new Date(str.slice(0, 10)) : new Date(value)
  if (Number.isNaN(date.getTime())) return fallback
  return date.toLocaleDateString()
}

/** Format API datetime as locale date + time */
export const formatDateTime = (value, fallback = '—') => {
  if (!value) return fallback
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return fallback
  return date.toLocaleString()
}
