/**
 * Converts voucher detail lines into .NET DataTable-compatible XML for SaveUpdatetSTG_VrMAsync.
 */

import { buildXmlDataSet, escapeXml, toXmlBool, toXmlDate, toXmlNumber, xmlCells } from './xmlHelpers'

/**
 * @param {import('../models/AjvModel').VoucherLine[]} lines
 * @returns {string}
 */
export function buildVoucherDetailXml(lines) {
  if (!Array.isArray(lines) || lines.length === 0) {
    throw new Error('At least one voucher detail line is required for XML generation')
  }

  const xmlRows = lines.map((line) =>
    xmlCells([
      ['VrLNo', toXmlNumber(line.VrLNo)],
      ['GLCL4Code', toXmlNumber(line.GLCL4Code)],
      ['Narration', escapeXml(line.Narration)],
      ['AmtDR', toXmlNumber(line.AmtDR)],
      ['AmtCR', toXmlNumber(line.AmtCR)],
      ['DeptCode', toXmlNumber(line.DeptCode)],
      ['EmpCode', toXmlNumber(line.EmpCode)],
      ['ChqNo', escapeXml(line.ChqNo)],
      ['ChqDate', toXmlDate(line.ChqDate)],
      ['InvNo', escapeXml(line.InvNo)],
      ['InvDate', toXmlDate(line.InvDate)],
      ['IsVHL', toXmlBool(line.IsVHL)],
      [
        'GLCL4CodeRef',
        line.GLCL4CodeRef == null || line.GLCL4CodeRef === ''
          ? ''
          : toXmlNumber(line.GLCL4CodeRef),
      ],
    ])
  )

  return buildXmlDataSet(xmlRows, 'tTG_VrD')
}
