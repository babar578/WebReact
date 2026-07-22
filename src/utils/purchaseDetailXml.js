/**
 * Converts purchase detail lines into .NET DataTable-compatible XML for SaveUpdatetTI_SPAsync.
 * Table: tTI_SPD (MdltTI_SPD)
 *
 * Purchase / sale invoice: Qty holds quantity, QtyCleared = 0.
 * Return invoice: Qty and QtyFOC = 0, QtyCleared holds return quantity.
 */

import { buildXmlDataSet, escapeXml, toXmlDate, toXmlNumber, xmlCells } from './xmlHelpers'

/** Return quantity entered on purchase/sale return lines */
export function getLineReturnQty(line) {
  return Number(line?.QtyCleared) || 0
}

function buildDetailRow(line, { isReturn = false } = {}) {
  const qtyCleared = isReturn ? getLineReturnQty(line) : 0
  const qty = isReturn ? 0 : Number(line.Qty) || 0
  const qtyFoc = isReturn ? 0 : Number(line.QtyFOC) || 0

  return xmlCells([
    ['SPInvLNo', toXmlNumber(line.SPInvLNo)],
    ['IMCL4Code', toXmlNumber(line.IMCL4Code)],
    ['Qty', toXmlNumber(qty)],
    ['QtyFOC', toXmlNumber(qtyFoc)],
    ['QtyCleared', toXmlNumber(qtyCleared)],
    ['Rate', toXmlNumber(line.Rate)],
    ['RateInv', 0],
    ['RateInvBase', 0],
    ['DiscPer', toXmlNumber(line.DiscPer)],
    ['TaxCodeGST', toXmlNumber(line.TaxCodeGST)],
    ['Freight', toXmlNumber(line.Freight)],
    ['DeptCode', toXmlNumber(line.DeptCode)],
    ['EmpCode', toXmlNumber(line.EmpCode)],
    ['GradeCode', toXmlNumber(line.GradeCode)],
    ['BatchNo', escapeXml(line.BatchNo)],
    ['LotNo', escapeXml(line.LotNo)],
    ['SrNo', escapeXml(line.SrNo)],
    ['SPInvNoRef', toXmlNumber(line.SPInvNoRef)],
    ['SPInvLNoRef', toXmlNumber(line.SPInvLNoRef)],
    ['SPInvNoFRef', escapeXml(line.SPInvNoFRef)],
    ['SPInvDateRef', toXmlDate(line.SPInvDateRef)],
  ])
}

/**
 * @param {import('../models/PurchaseModel').PurchaseLine[]} lines
 * @param {{ isReturn?: boolean }} [options]
 * @returns {string}
 */
export function buildPurchaseDetailXml(lines, { isReturn = false } = {}) {
  const rows = (lines || []).filter((line) => Number(line.IMCL4Code) > 0)

  const saveRows = isReturn
    ? rows.filter((line) => getLineReturnQty(line) > 0)
    : rows

  if (saveRows.length === 0) {
    throw new Error(
      isReturn
        ? 'At least one return line with Qty Cleared > 0 is required'
        : 'At least one purchase detail line is required for XML generation'
    )
  }

  const xmlRows = saveRows.map((line) => buildDetailRow(line, { isReturn }))

  return buildXmlDataSet(xmlRows, 'tTI_SPD')
}
