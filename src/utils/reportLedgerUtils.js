/**
 * Legacy ledger sort: IsOP DESC, Transaction Date ASC, Entry order ASC.
 * @param {object[]} rows
 */
export function sortLedgerRows(rows) {
  return [...(rows || [])].sort((a, b) => {
    const isOp = (r) => {
      const v = r.IsOP
      if (v === true || String(v).toUpperCase() === 'Y' || String(v) === '1') return 1
      return 0
    }
    const opDiff = isOp(b) - isOp(a)
    if (opDiff !== 0) return opDiff

    const dateA = String(a.TrnDate || a.VrDate || '')
    const dateB = String(b.TrnDate || b.VrDate || '')
    if (dateA < dateB) return -1
    if (dateA > dateB) return 1

    const trnA = Number(a.TrnNo) || Number(a.VrNo) || 0
    const trnB = Number(b.TrnNo) || Number(b.VrNo) || 0
    if (trnA !== trnB) return trnA - trnB

    const timeA = String(a.ETime || a.Etime || '')
    const timeB = String(b.ETime || b.Etime || '')
    if (timeA && timeB && timeA !== timeB) {
      if (timeA < timeB) return -1
      if (timeA > timeB) return 1
    }

    return (Number(a.VrLNo) || 0) - (Number(b.VrLNo) || 0)
  })
}

/**
 * Group ledger rows by KeyFld (account key).
 * @param {object[]} rows
 */
export function groupLedgerByKeyFld(rows) {
  const sorted = sortLedgerRows(rows)
  const groups = []
  let current = null

  sorted.forEach((row) => {
    const key = row.KeyFld || `${row.GLCL4Code || 'x'}`
    if (!current || current.key !== key) {
      current = {
        key,
        accountName: row.GLCL4Name || row.KeyFld || 'Account',
        accountAbbr: row.GLCL4Abbr || '',
        fyName: row.FYName || '',
        accountGroup: [row.GLCL1Type, row.GLCL1Name, row.GLCL2Name, row.GLCL3Name]
          .filter(Boolean)
          .join(' » '),
        curAbbrDflt: row.CurAbbrDflt || row.CurAbbr || row.CurName || '',
        preparedBy: row.UName || '',
        rows: [],
      }
      groups.push(current)
    }
    current.rows.push(row)
  })

  return groups
}

/**
 * Sum numeric column across rows.
 * @param {object[]} rows
 * @param {string} key
 */
export function sumColumn(rows, key) {
  return (rows || []).reduce((s, r) => s + (Number(r[key]) || 0), 0)
}
