/**
 * Converts inventory detail lines into .NET DataTable-compatible XML.
 * Table: tTI_IDD (MdltSTI_IDD) — SaveUpdatetSTI_IDAsync VrDetl.
 */

import { buildXmlDataSet, escapeXml, toXmlBool, toXmlNumber } from './xmlHelpers'

function buildDetailRow(line) {
  return [
    ['InvDocNo', toXmlNumber(line.InvDocNo)],
    ['InvDocLNo', toXmlNumber(line.InvDocLNo)],
    ['InvDocNoRef', toXmlNumber(line.InvDocNoRef)],
    ['InvDocLNoRef', toXmlNumber(line.InvDocLNoRef)],
    ['IMCL4Code', toXmlNumber(line.IMCL4Code)],
    ['Qty', toXmlNumber(line.Qty)],
    ['QtyCleared', toXmlNumber(line.QtyCleared)],
    ['Rate', toXmlNumber(line.Rate)],
    ['DeptCode', toXmlNumber(line.DeptCode)],
    ['ShopCode', toXmlNumber(line.ShopCode)],
    ['EmpCode', toXmlNumber(line.EmpCode)],
    ['GradeCode', toXmlNumber(line.GradeCode)],
    ['BatchNo', escapeXml(line.BatchNo)],
    ['LotNo', escapeXml(line.LotNo)],
    ['SrNo', escapeXml(line.SrNo)],
    ['IsWaste', toXmlBool(line.IsWaste)],
    ['RateInv', toXmlNumber(line.RateInv)],
    ['RateInvBase', toXmlNumber(line.RateInvBase)],
    ['InvTrnNo', toXmlNumber(line.InvTrnNo)],
  ]
    .map(([tag, val]) => `<${tag}>${val}</${tag}>`)
    .join('')
}

/**
 * @param {import('../models/InvDocModel').InvDocDetail[]} lines
 * @returns {string}
 */
export function buildInvDocDetailXml(lines) {
  const saveRows = (lines || []).filter((line) => Number(line.IMCL4Code) > 0)

  if (saveRows.length === 0) {
    throw new Error('At least one inventory detail line is required for XML generation')
  }

  const xmlRows = saveRows.map((line, index) =>
    buildDetailRow({
      ...line,
      InvDocLNo: Number(line.InvDocLNo) > 0 ? line.InvDocLNo : index + 1,
    })
  )

  return buildXmlDataSet(xmlRows, 'tTI_IDD')
}
