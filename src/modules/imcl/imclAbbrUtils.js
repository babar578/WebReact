/**
 * Item Classification code generation utilities.
 *
 * IMCL3 IMCL3Name — parent IMCL2Name + 2-digit suffix (padded to 8).
 */

/** Pad numeric input to 2 digits — e.g. 1 → "01", 9 → "09", max 99 */
export function padTwoDigits(value) {
  const digits = String(value ?? '').replace(/\D/g, '').slice(0, 2)
  if (!digits) return ''
  const num = Math.min(Number(digits), 99)
  return String(num).padStart(2, '0')
}

/**
 * IMCL3 generated name — parent IMCL2Name + user suffix (2), left-padded to 8 digits.
 */
export function buildImcl3Name(parentImcl2Name, suffix) {
  const parent = String(parentImcl2Name ?? '').replace(/\D/g, '')
  const child = padTwoDigits(suffix)
  if (!parent || !child) return ''
  const combined = `${parent}${child}`
  return combined.padStart(8, '0').slice(0, 8)
}

/** Extract trailing 2-digit suffix from a generated hierarchical code */
export function extractCodeSuffix(fullValue, parentPrefix) {
  const full = String(fullValue ?? '').replace(/\D/g, '')
  const prefix = String(parentPrefix ?? '').replace(/\D/g, '')
  if (!full) return ''
  if (prefix && full.startsWith(prefix)) {
    return padTwoDigits(full.slice(prefix.length))
  }
  return padTwoDigits(full.slice(-2))
}

/** Format IMCL1 dropdown label: code + " - " + name */
export function formatImcl1OptionLabel(row) {
  const code = row.IMCL1Code ?? row.imcL1Code ?? row.code ?? ''
  const name = row.IMCL1Name || row.imcL1Name || row.name || ''
  if (code && name) return `${code} - ${name}`
  return name || String(code)
}
