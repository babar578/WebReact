/**
 * Purchase line & summary calculations — ratio-based header discount/freight allocation.
 * Mirrors legacy Blazor field names (xAmtGross, xDiscAmtH, xFreightH, …).
 */

const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100

function effectiveQty(line, isReturn) {
  if (isReturn) return Number(line.QtyCleared) || 0
  return Number(line.Qty) || 0
}

/** Gross qty used for ratio allocation (invoice qty, not return qty). */
function ratioQty(line, isReturn) {
  if (isReturn) return Number(line.Qty) || Number(line.xQtyBal) || 0
  return Number(line.Qty) || 0
}

/**
 * Recalculate all derived amounts on one line.
 * @param {object} line
 * @param {object} header — DiscAmtM, FreightM, ExRate
 * @param {object} ctx — { isReturn, totalGrossForRatio }
 */
export function calcPurchaseLine(line, header, ctx = {}) {
  const { isReturn = false, totalGrossForRatio = 0 } = ctx
  const exRate = Number(header.ExRate) || 1
  const qty = effectiveQty(line, isReturn)
  const rate = Number(line.Rate) || 0

  const xAmtGross = round2(qty * rate)
  const discPer = Number(line.DiscPer) || 0
  const xDiscAmt = round2((xAmtGross * discPer) / 100)

  const lineGrossForRatio = round2(ratioQty(line, isReturn) * rate)
  const ratio = totalGrossForRatio > 0 ? lineGrossForRatio / totalGrossForRatio : 0

  const discAmtM = Number(header.DiscAmtM) || 0
  const freightM = Number(header.FreightM) || 0
  const xDiscAmtH = round2(discAmtM * ratio)
  const xDiscAmtTotal = round2(xDiscAmt + xDiscAmtH)
  const xAmtGrossAfterDisc = round2(xAmtGross - xDiscAmtTotal)

  const taxPerGst = Number(line.TaxPerGST) || 0
  const xGSTAmt = round2((xAmtGrossAfterDisc * taxPerGst) / 100)

  const freightLine = Number(line.Freight) || 0
  const xFreightH = round2(freightM * ratio)
  const xFreightTotal = round2(freightLine + xFreightH)

  const taxPerWht = Number(line.TaxPerWHT) || 0
  const xWHTAmt = round2((xAmtGrossAfterDisc * taxPerWht) / 100)

  const xAmtNet = round2(xAmtGrossAfterDisc + xGSTAmt + xFreightTotal - xWHTAmt)

  return {
    ...line,
    xAmtGross,
    xDiscAmt,
    xDiscAmtH,
    xDiscAmtTotal,
    xAmtGrossAfterDisc,
    xGSTAmt,
    xFreightH,
    xFreightTotal,
    xWHTAmt,
    xAmtNet,
    xRateBase: round2(rate * exRate),
    xAmtGrossBase: round2(xAmtGross * exRate),
    xDiscAmtBase: round2(xDiscAmt * exRate),
    xDiscAmtHBase: round2(xDiscAmtH * exRate),
    xDiscAmtTotalBase: round2(xDiscAmtTotal * exRate),
    xAmtGrossAfterDiscBase: round2(xAmtGrossAfterDisc * exRate),
    xGSTAmtBase: round2(xGSTAmt * exRate),
    FreightBase: round2(freightLine * exRate),
    xFreightHBase: round2(xFreightH * exRate),
    xFreightTotalBase: round2(xFreightTotal * exRate),
    xWHTAmtBase: round2(xWHTAmt * exRate),
    xAmtNetBase: round2(xAmtNet * exRate),
  }
}

/**
 * Recalculate every line and return { lines, summary }.
 * @param {object[]} lines
 * @param {object} header
 * @param {{ isReturn?: boolean }} [options]
 */
export function recalcPurchaseDocument(lines, header, options = {}) {
  const { isReturn = false } = options
  const allLines = lines || []
  const activeLines = allLines.filter((l) => Number(l.IMCL4Code) > 0)

  const totalGrossForRatio = activeLines.reduce((sum, line) => {
    const qty = ratioQty(line, isReturn)
    const rate = Number(line.Rate) || 0
    return sum + qty * rate
  }, 0)

  const ctx = { isReturn, totalGrossForRatio: round2(totalGrossForRatio) }
  const recalculated = allLines.map((line) => {
    if (!Number(line.IMCL4Code)) return line
    return calcPurchaseLine(line, header, ctx)
  })

  const summary = {
    xAmtGross: 0,
    xDiscAmt: 0,
    xDiscAmtH: 0,
    xDiscAmtTotal: 0,
    xGSTAmt: 0,
    xFreightTotal: 0,
    xWHTAmt: 0,
    xAmtNet: 0,
  }

  recalculated
    .filter((line) => Number(line.IMCL4Code) > 0)
    .forEach((line) => {
      summary.xAmtGross += line.xAmtGross || 0
      summary.xDiscAmt += line.xDiscAmt || 0
      summary.xDiscAmtH += line.xDiscAmtH || 0
      summary.xDiscAmtTotal += line.xDiscAmtTotal || 0
      summary.xGSTAmt += line.xGSTAmt || 0
      summary.xFreightTotal += line.xFreightTotal || 0
      summary.xWHTAmt += line.xWHTAmt || 0
      summary.xAmtNet += line.xAmtNet || 0
    })

  Object.keys(summary).forEach((k) => {
    summary[k] = round2(summary[k])
  })

  return { lines: recalculated, summary }
}
