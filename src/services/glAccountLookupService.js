import { glcl4Service } from './glcl4Service'

/**
 * GL Account lookup service — abstraction for dropdown/search controls.
 *
 * Architecture:
 *   GroupForm (and future modules) call this service only — never glcl4Service directly.
 *   When a dedicated GL CL4 lookup API is available, replace the implementation
 *   inside getGlAccounts() without changing form components.
 *
 * Current implementation: Level-4 accounts from GettSTG_GLCL4Async.
 *
 * @typedef {{ code: number, name: string, abbr: string, label: string }} GlAccountOption
 */

const CACHE_KEY = 'webreact_glcl4_lookup_cache'
const CACHE_TTL_MS = 30 * 60 * 1000
const GLCL4_LIST_TIMEOUT_MS = 90000

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function readCache() {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (!parsed?.savedAt || !Array.isArray(parsed.options)) return null
    if (Date.now() - parsed.savedAt > CACHE_TTL_MS) return null
    return parsed.options
  } catch {
    return null
  }
}

function writeCache(options) {
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ savedAt: Date.now(), options })
    )
  } catch {
    /* quota exceeded — ignore */
  }
}

function mapRows(rows, includeInactive, glcl3Types) {
  const typeSet =
    Array.isArray(glcl3Types) && glcl3Types.length
      ? new Set(glcl3Types.map((t) => String(t).toUpperCase()))
      : null

  return rows
    .filter((row) => Number(row.GLCL4Code) > 0)
    .filter((row) => includeInactive || row.IsActive !== false)
    .filter((row) => {
      if (!typeSet) return true
      return typeSet.has(String(row.GLCL3Type || '').toUpperCase())
    })
    .map((row) => {
      const code = Number(row.GLCL4Code) || 0
      const name = row.GLCL4Name || ''
      const abbr = row.GLCL4Abbr || ''
      const label = abbr ? `${abbr} — ${name}` : name || String(code)
      return {
        code,
        name,
        abbr,
        label,
        isActive: row.IsActive !== false,
        glcl1Code: Number(row.GLCL1Code) || 0,
        glcl2Code: Number(row.GLCL2Code) || 0,
        glcl3Code: Number(row.GLCL3Code) || 0,
        glcl1Type: row.GLCL1Type || '',
        glcl3Type: row.GLCL3Type || '',
        pAddress: row.PAddress || '',
        ntnNo: row.NTNNo || '',
        gstNo: row.GSTNo || '',
        mobile: row.Mobile || '',
        email: row.Email || '',
        cPerson: row.CPerson || '',
      }
    })
    .sort((a, b) => a.code - b.code)
}

export const glAccountLookupService = {
  /**
   * Returns GL CL4 accounts formatted for dropdowns.
   * @param {{ includeInactive?: boolean, useCache?: boolean, timeout?: number, glcl3Types?: string[] }} [options]
   * @returns {Promise<GlAccountOption[]>}
   */
  async getGlAccounts(options = {}) {
    const {
      includeInactive = false,
      useCache = true,
      timeout = GLCL4_LIST_TIMEOUT_MS,
      glcl3Types,
    } = options

    if (useCache && !glcl3Types?.length) {
      const cached = readCache()
      if (cached?.length) {
        return includeInactive ? cached : cached.filter((o) => o.isActive !== false)
      }
    }

    let lastError = null
    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        const rows = await glcl4Service.getGlcl4List({ timeout })
        const allOptions = mapRows(rows, true, null)
        writeCache(allOptions)
        return mapRows(rows, includeInactive, glcl3Types)
      } catch (err) {
        lastError = err
        if (attempt === 0) await sleep(1500)
      }
    }

    throw lastError
  },

  /**
   * Active L4 accounts filtered by GLCL3Type (CUSTOMER | VENDOR | BANK | CASH).
   * @param {string|string[]} accountType
   */
  async getByAccountType(accountType, options = {}) {
    const types = Array.isArray(accountType)
      ? accountType
      : accountType
        ? [accountType]
        : []
    return this.getGlAccounts({
      ...options,
      includeInactive: false,
      glcl3Types: types.map((t) => String(t).toUpperCase()),
    })
  },

  /** Clear cached GL account list (e.g. after COA maintenance). */
  clearCache() {
    try {
      sessionStorage.removeItem(CACHE_KEY)
    } catch {
      /* ignore */
    }
  },
}
