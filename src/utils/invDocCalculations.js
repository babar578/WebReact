/**
 * Inventory store document line & header totals.
 * Spec §6 — no header discount/freight allocation (unlike purchase).
 */

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100

/**
 * Recalculate derived amounts on one detail line.
 * @param {object} line
 */
export function calcInvDocLine(line) {
  const qty = Number(line.Qty) || 0
  const rate = Number(line.Rate) || 0
  const discPer = Number(line.DiscPer) || 0
  const xGlobalDisc = Number(line.xGlobalDisc) || 0
  const freight = Number(line.Freight) || 0
  const exRate = Number(line.ExRate) || 1

  const xAmtGross = round2(qty * rate)
  const xDiscAmount = round2((xAmtGross * discPer) / 100)
  const xAmtGrossAfterDisc = round2(xAmtGross - xDiscAmount - xGlobalDisc)
  const xNetAmount = round2(xAmtGross - xDiscAmount - xGlobalDisc + freight)

  return {
    ...line,
    xAmtGross,
    xDiscAmount,
    xAmtGrossAfterDisc,
    xNetAmount,
    xAmtGrossBase: round2(xAmtGross * exRate),
    RateInvBase: round2((Number(line.RateInv) || 0) * exRate),
  }
}

/**
 * Recalculate every line + header summary totals.
 * @param {object[]} lines
 * @param {object} [header]
 * @returns {{ lines: object[], summary: object }}
 */
export function recalcInvDocument(lines, header = {}) {
  const allLines = lines || []
  const activeLines = allLines.filter((l) => Number(l.IMCL4Code) > 0)

  const sumGross = activeLines.reduce((sum, line) => {
    const qty = Number(line.Qty) || 0
    const rate = Number(line.Rate) || 0
    return sum + qty * rate
  }, 0)

  const recalculated = allLines.map((line) => {
    if (!Number(line.IMCL4Code)) return line
    const withEx = { ...line, ExRate: Number(header.ExRate) || 1 }
    const calc = calcInvDocLine(withEx)
    const xRatio = sumGross > 0 ? (calc.xAmtGross || 0) / sumGross : 0
    return { ...calc, xRatio }
  })

  const summary = {
    xSumGrossAmt: 0,
    xSumDistAmt: 0,
    xSumGrossAmtAftrDist: 0,
    xSumFreight: 0,
    xSumNetAmt: 0,
  }

  recalculated
    .filter((line) => Number(line.IMCL4Code) > 0)
    .forEach((line) => {
      summary.xSumGrossAmt += line.xAmtGross || 0
      summary.xSumDistAmt += line.xDiscAmount || 0
      summary.xSumGrossAmtAftrDist += line.xAmtGrossAfterDisc || 0
      summary.xSumFreight += Number(line.Freight) || 0
      summary.xSumNetAmt += line.xNetAmount || 0
    })

  Object.keys(summary).forEach((k) => {
    summary[k] = round2(summary[k])
  })

  return { lines: recalculated, summary }
}
