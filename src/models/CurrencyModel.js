/**
 * Currency model — mirrors MdltST_Cur from bmSmartX.MODELS.MdlSetups.
 *
 * UI/form state uses PascalCase (CurCode, CurName, …).
 * API requests use camelCase (curCode, curName, …) per tST_CursController contract.
 */

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000'

/** Default empty currency — CurCode 0 signals new record to SaveUpdatetST_CurAsync */
export function emptyCurrency() {
  return {
    CurCode: 0,
    CurName: '',
    CurAbbr: '',
    ExRate: '',
    ExRateDate: new Date().toISOString().slice(0, 10),
    IsActive: true,
    IsLocked: false,
    UName: '',
    MachID: '',
    ETime: null,
    UNameLM: '',
    MachIDLM: '',
    ETimeLM: null,
    UID: EMPTY_GUID,
  }
}

/**
 * Normalize API response (camelCase or PascalCase) to PascalCase form fields.
 */
export function normalizeCurrency(currency) {
  if (!currency) return emptyCurrency()

  const exRateDate = currency.ExRateDate ?? currency.exRateDate
  const eTime = currency.ETime ?? currency.eTime
  const eTimeLM = currency.ETimeLM ?? currency.eTimeLM

  return {
    CurCode: currency.CurCode ?? currency.curCode ?? 0,
    CurName: currency.CurName || currency.curName || '',
    CurAbbr: currency.CurAbbr || currency.curAbbr || '',
    ExRate: currency.ExRate ?? currency.exRate ?? '',
    ExRateDate: toDateInputValue(exRateDate),
    IsActive: currency.IsActive ?? currency.isActive ?? true,
    IsLocked: currency.IsLocked ?? currency.isLocked ?? false,
    UName: currency.UName || currency.uName || '',
    MachID: currency.MachID || currency.machID || '',
    ETime: eTime || null,
    UNameLM: currency.UNameLM || currency.uNameLM || '',
    MachIDLM: currency.MachIDLM || currency.machIDLM || '',
    ETimeLM: eTimeLM || null,
    UID: currency.UID || currency.uid || EMPTY_GUID,
  }
}

/** Convert API DateTime to yyyy-MM-dd for HTML date inputs */
export function toDateInputValue(value) {
  if (!value) return new Date().toISOString().slice(0, 10)
  const str = String(value)
  if (str.length >= 10) return str.slice(0, 10)
  return new Date(value).toISOString().slice(0, 10)
}

/** Optional date fields — null / min .NET date → empty string for inputs */
export function toOptionalDateInputValue(value) {
  if (value == null || value === '') return ''
  const str = String(value).trim()
  if (!str || str.startsWith('0001-01-01')) return ''
  if (str.length >= 10) {
    const datePart = str.slice(0, 10)
    return datePart === '0001-01-01' ? '' : datePart
  }
  const parsed = new Date(value)
  if (Number.isNaN(parsed.getTime())) return ''
  return parsed.toISOString().slice(0, 10)
}

/** True when yyyy-MM-dd is a real calendar date (not empty / SQL null date) */
export function isValidDateInput(dateStr) {
  if (!dateStr || dateStr === '0001-01-01') return false
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateStr).slice(0, 10))
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const d = new Date(year, month - 1, day)
  return d.getFullYear() === year && d.getMonth() === month - 1 && d.getDate() === day
}

/**
 * Build pMdltST_Cur body for SaveUpdatetST_CurAsync / DeletetSC_CurAsync.
 * Property names must be camelCase to match the API contract.
 *
 * @param {object} formData — PascalCase form/grid state
 * @param {object} [audit] — optional audit overrides (uName, machID, eTime, …)
 */
export function toMdltST_Cur(formData, audit = {}) {
  const dateValue = formData.ExRateDate ?? formData.exRateDate
  const exRateDate =
    dateValue && !String(dateValue).includes('T')
      ? `${String(dateValue).slice(0, 10)}T00:00:00`
      : dateValue || ''

  return {
    curCode: Number(formData.CurCode ?? formData.curCode) || 0,
    curName: (formData.CurName ?? formData.curName ?? '').trim(),
    curAbbr: (formData.CurAbbr ?? formData.curAbbr ?? '').trim(),
    exRate: Number(formData.ExRate ?? formData.exRate) || 0,
    exRateDate,
    isActive: Boolean(formData.IsActive ?? formData.isActive ?? true),
    isLocked: Boolean(formData.IsLocked ?? formData.isLocked ?? false),
    uName: audit.uName ?? formData.UName ?? formData.uName ?? '',
    machID: audit.machID ?? formData.MachID ?? formData.machID ?? '',
    eTime: audit.eTime ?? formData.ETime ?? formData.eTime ?? null,
    uNameLM: audit.uNameLM ?? formData.UNameLM ?? formData.uNameLM ?? '',
    machIDLM: audit.machIDLM ?? formData.MachIDLM ?? formData.machIDLM ?? '',
    eTimeLM: audit.eTimeLM ?? formData.ETimeLM ?? formData.eTimeLM ?? null,
    uid: formData.UID ?? formData.uid ?? EMPTY_GUID,
  }
}

/** @deprecated Use toMdltST_Cur — kept for imports that expect PascalCase payload */
export function toApiPayload(formData) {
  return toMdltST_Cur(formData)
}
