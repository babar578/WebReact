/** Totals for rpt_TI_SP-style invoice print footer. */
export function sumSpLineTotals(lines) {
  const rows = lines || []
  return rows.reduce(
    (acc, line) => ({
      gross: acc.gross + (Number(line.xAmtGross) || 0),
      disc: acc.disc + (Number(line.xDiscAmtTotal) || 0),
      grossAfterDisc: acc.grossAfterDisc + (Number(line.xAmtGrossAfterDisc) || 0),
      wht: acc.wht + (Number(line.xWHTAmt) || 0),
      gst: acc.gst + (Number(line.xGSTAmt) || 0),
      freight:
        acc.freight + (Number(line.Freight) || 0) + (Number(line.xFreightTotal) || 0),
      net: acc.net + (Number(line.xAmtNet) || 0),
    }),
    { gross: 0, disc: 0, grossAfterDisc: 0, wht: 0, gst: 0, freight: 0, net: 0 }
  )
}

export function spInvoiceTypeLabel(header) {
  return header?.IsCash ? 'CASH' : 'CREDIT'
}
