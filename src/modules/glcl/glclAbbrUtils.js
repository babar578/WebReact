/** Pad numeric input to 2 digits — e.g. 1 → "01" */
export function padTwoDigits(value) {
  const digits = String(value ?? '').replace(/\D/g, '').slice(0, 2)
  if (!digits) return ''
  return digits.padStart(2, '0')
}

/** Pad numeric input to 4 digits — e.g. 12 → "0012" (Level IV local segment) */
export function padFourDigits(value) {
  const digits = String(value ?? '').replace(/\D/g, '').slice(0, 4)
  if (!digits) return ''
  return digits.padStart(4, '0')
}

/**
 * Extract trailing local segment from a hyphenated abbreviation.
 * L3 local = 2 chars; L4 local = 4 chars (legacy substring rules).
 */
export function extractAbbrSuffix(fullAbbr, parentPrefix) {
  if (!fullAbbr) return ''
  if (parentPrefix && fullAbbr.startsWith(`${parentPrefix}-`)) {
    return fullAbbr.slice(parentPrefix.length + 1)
  }
  const parts = String(fullAbbr).split('-')
  return parts[parts.length - 1] || ''
}

export function buildGlcl1Abbr(suffix) {
  return padTwoDigits(suffix)
}

export function buildGlcl2Abbr(parentAbbr, suffix) {
  const parent = String(parentAbbr ?? '').trim()
  const child = padTwoDigits(suffix)
  if (!parent || !child) return ''
  return `${parent}-${child}`
}

export function buildGlcl3Abbr(parentAbbr, suffix) {
  return buildGlcl2Abbr(parentAbbr, suffix)
}

/** Compose Level IV abbr: {GLCL3Abbr}-{local4} */
export function buildGlcl4Abbr(parentAbbr, suffix) {
  const parent = String(parentAbbr ?? '').trim()
  const child = padFourDigits(suffix)
  if (!parent || !child) return ''
  return `${parent}-${child}`
}

/**
 * Suggest next local 4-digit suffix under a Level III parent from existing L4 rows.
 * @param {Array<{ GLCL4Abbr?: string, GLCL3Code?: number }>} siblings
 * @param {string} parentAbbr
 * @param {number} [parentGlcl3Code]
 */
export function suggestNextGlcl4Suffix(siblings, parentAbbr, parentGlcl3Code) {
  const under = (siblings || []).filter((r) => {
    if (parentGlcl3Code != null && Number(r.GLCL3Code) !== Number(parentGlcl3Code)) return false
    return true
  })
  let max = 0
  under.forEach((r) => {
    const local = extractAbbrSuffix(r.GLCL4Abbr, parentAbbr)
    const n = Number(String(local).replace(/\D/g, '')) || 0
    if (n > max) max = n
  })
  return padFourDigits(max + 1)
}
