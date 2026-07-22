import { formatLedgerAmount } from './accountLedgerPrintUtils'

export function sortItemTrialRows(rows) {
  return [...(rows || [])].sort((a, b) => {
    const c2 = (Number(a.IMCL2Code) || 0) - (Number(b.IMCL2Code) || 0)
    if (c2 !== 0) return c2
    return (Number(a.IMCL3Code) || 0) - (Number(b.IMCL3Code) || 0)
  })
}

export function sumItemTrialAmounts(rows) {
  return (rows || []).reduce(
    (acc, row) => ({
      qtyCL: acc.qtyCL + (Number(row.QtyCL) || 0),
      amtOP: acc.amtOP + (Number(row.AmtOP) || 0),
      amtR: acc.amtR + (Number(row.AmtR) || 0),
      amtI: acc.amtI + (Number(row.AmtI) || 0),
      amtCL: acc.amtCL + (Number(row.AmtCL) || 0),
    }),
    { qtyCL: 0, amtOP: 0, amtR: 0, amtI: 0, amtCL: 0 }
  )
}

export { formatLedgerAmount as formatItemTrialQty }
