import { useCallback, useMemo, useRef, useState } from 'react'
import Button from '../../components/common/Button'
import LookupCombobox from '../../components/common/LookupCombobox'
import { formatNumber } from '../../utils/formatters'
import { emptyInvDocLine, nextInvLineNumber } from '../../models/InvDocModel'

const COLUMNS = [
  { key: 'InvDocLNo', label: 'L #', readonly: true, width: '52px' },
  { key: 'IMCL4Name', label: 'Item', width: '180px' },
  { key: 'UnitName', label: 'Unit', readonly: true, width: '72px' },
  { key: 'Qty', label: 'Qty', width: '72px', numeric: true },
  { key: 'Rate', label: 'Rate', width: '88px', numeric: true },
  { key: 'xAmtGross', label: 'Gross', readonly: true, numeric: true, width: '88px' },
  { key: 'DiscPer', label: 'Disc %', width: '68px', numeric: true },
  { key: 'Freight', label: 'Freight', width: '72px', numeric: true },
  { key: 'xNetAmount', label: 'Net Amt', readonly: true, numeric: true, width: '96px' },
  { key: 'DeptCode', label: 'Department', lookup: 'dept', width: '140px' },
  { key: 'EmpCode', label: 'Employee', lookup: 'emp', width: '140px' },
  { key: 'ShopCode', label: 'Shop', lookup: 'shop', width: '120px' },
  { key: 'GradeCode', label: 'Grade', lookup: 'grade', width: '120px' },
  { key: 'BatchNo', label: 'Batch', width: '88px' },
  { key: 'LotNo', label: 'Lot', width: '72px' },
  { key: 'SrNo', label: 'Serial', width: '88px' },
  { key: 'IsWaste', label: 'Waste', width: '64px' },
]

function isBlankLine(line) {
  return !Number(line.IMCL4Code)
}

function isTrailingBlankLine(line, allLines) {
  if (!allLines?.length || !isBlankLine(line)) return false
  return allLines[allLines.length - 1]._id === line._id
}

function renumberLines(rows) {
  let seq = 1
  return rows.map((line) => {
    if (isBlankLine(line)) return line
    const next = { ...line, InvDocLNo: seq }
    seq += 1
    return next
  })
}

function ensureTrailingBlankLine(rows) {
  if (!rows.length || !isBlankLine(rows[rows.length - 1])) {
    return [...rows, emptyInvDocLine({ InvDocLNo: nextInvLineNumber(rows) })]
  }
  return rows
}

export default function InventoryLineGrid({
  lines,
  onChange,
  lookups,
  lineErrors = {},
  readOnly = false,
  allowAddDelete = true,
  showDiscFreight = true,
  gridSearch = '',
  onGridSearchChange,
}) {
  const {
    items = [],
    departments = [],
    employees = [],
    shops = [],
    grades = [],
    itemsLoading = false,
    itemsError = null,
  } = lookups || {}
  const qtyRefs = useRef({})
  const gridRef = useRef(null)
  const [localSearch, setLocalSearch] = useState('')

  const search = onGridSearchChange ? gridSearch : localSearch
  const setSearch = onGridSearchChange || setLocalSearch

  const visibleColumns = useMemo(() => {
    if (showDiscFreight) return COLUMNS
    return COLUMNS.filter((c) => c.key !== 'DiscPer' && c.key !== 'Freight')
  }, [showDiscFreight])

  const displayLines = useMemo(() => {
    if (readOnly || !allowAddDelete) return lines
    return ensureTrailingBlankLine(lines)
  }, [lines, readOnly, allowAddDelete])

  const filteredLines = useMemo(() => {
    const term = String(search || '').trim().toLowerCase()
    if (!term) return displayLines
    return displayLines.filter((line) => {
      if (isBlankLine(line) && isTrailingBlankLine(line, displayLines)) return true
      return [
        line.IMCL4Name,
        line.IMCL4Code,
        line.BatchNo,
        line.LotNo,
        line.SrNo,
        line.DeptName,
        line.EmpName,
      ]
        .map((v) => String(v ?? '').toLowerCase())
        .join(' ')
        .includes(term)
    })
  }, [displayLines, search])

  const columnSums = useMemo(() => {
    const active = displayLines.filter((l) => !isBlankLine(l))
    return {
      Qty: active.reduce((s, l) => s + (Number(l.Qty) || 0), 0),
      xAmtGross: active.reduce((s, l) => s + (Number(l.xAmtGross) || 0), 0),
      Freight: active.reduce((s, l) => s + (Number(l.Freight) || 0), 0),
      xNetAmount: active.reduce((s, l) => s + (Number(l.xNetAmount) || 0), 0),
    }
  }, [displayLines])

  const commitLines = useCallback(
    (next) => {
      const cleaned = next.filter((l, i, arr) => {
        if (!isBlankLine(l)) return true
        return i === arr.length - 1
      })
      onChange(renumberLines(cleaned))
    },
    [onChange]
  )

  const updateLine = useCallback(
    (lineId, patch) => {
      const next = displayLines.map((line) =>
        line._id === lineId ? { ...line, ...patch } : line
      )
      commitLines(next)
    },
    [displayLines, commitLines]
  )

  const handleItemSelect = useCallback(
    (lineId, { code, name, option }) => {
      const opt = option || {}
      updateLine(lineId, {
        IMCL4Code: code,
        IMCL4Name: name,
        IMCL4Desc: opt.desc || '',
        UnitName: opt.unitName || opt.uom || '',
        UOM: opt.uom || opt.unitName || '',
        Rate: opt.rate ?? '',
        RateInv: opt.rate ?? 0,
        xQtyBal: opt.balQty ?? 0,
        BatchNo: opt.batchNo || '',
        LotNo: opt.lotNo || '',
        SrNo: opt.srNo || '',
        GradeCode: opt.gradeCode || 0,
        GradeName: opt.gradeName || '',
        IsFracQtyAllow: Boolean(opt.isFracQtyAllow),
        IsSrNoRequired: Boolean(opt.isSrNoRequired),
        IMCL4Image: opt.image || '',
      })
      requestAnimationFrame(() => {
        qtyRefs.current[lineId]?.focus?.()
      })
    },
    [updateLine]
  )

  const clearLine = useCallback(
    (line) => {
      if (isTrailingBlankLine(line, displayLines)) {
        updateLine(line._id, emptyInvDocLine({ _id: line._id, InvDocLNo: line.InvDocLNo }))
        return
      }
      commitLines(displayLines.filter((l) => l._id !== line._id))
    },
    [displayLines, commitLines, updateLine]
  )

  const deleteLine = useCallback(
    (line) => {
      commitLines(displayLines.filter((l) => l._id !== line._id))
    },
    [displayLines, commitLines]
  )

  const addLine = () => {
    commitLines([...lines.filter((l) => !isBlankLine(l)), emptyInvDocLine()])
  }

  const handleActionClick = (e, fn) => {
    e.preventDefault()
    e.stopPropagation()
    fn()
  }

  const renderCell = (line, col) => {
    const errKey = `line_${line._id}`
    const rowErr = lineErrors[errKey] || lineErrors[line._id] || {}

    if (col.key === 'IMCL4Name') {
      return (
        <LookupCombobox
          name={`item-${line._id}`}
          value={line.IMCL4Code}
          displayName={line.IMCL4Name}
          options={items}
          loading={itemsLoading}
          readOnly={readOnly}
          error={rowErr.IMCL4Code}
          placeholder="Select item…"
          onSelect={(sel) => handleItemSelect(line._id, sel)}
        />
      )
    }

    if (col.lookup === 'dept') {
      return (
        <LookupCombobox
          name={`dept-${line._id}`}
          value={line.DeptCode}
          displayName={line.DeptName}
          options={departments}
          readOnly={readOnly}
          placeholder="Select department…"
          onSelect={({ code, name }) => updateLine(line._id, { DeptCode: code, DeptName: name })}
        />
      )
    }
    if (col.lookup === 'emp') {
      return (
        <LookupCombobox
          name={`emp-${line._id}`}
          value={line.EmpCode}
          displayName={line.EmpName}
          options={employees}
          readOnly={readOnly}
          placeholder="Select employee…"
          onSelect={({ code, name }) => updateLine(line._id, { EmpCode: code, EmpName: name })}
        />
      )
    }
    if (col.lookup === 'shop') {
      return (
        <LookupCombobox
          name={`shop-${line._id}`}
          value={line.ShopCode}
          displayName={line.ShopName}
          options={shops}
          readOnly={readOnly}
          placeholder="Select shop…"
          onSelect={({ code, name }) => updateLine(line._id, { ShopCode: code, ShopName: name })}
        />
      )
    }
    if (col.lookup === 'grade') {
      return (
        <LookupCombobox
          name={`grade-${line._id}`}
          value={line.GradeCode}
          displayName={line.GradeName}
          options={grades}
          readOnly={readOnly}
          placeholder="Select grade…"
          onSelect={({ code, name }) => updateLine(line._id, { GradeCode: code, GradeName: name })}
        />
      )
    }

    if (col.key === 'IsWaste') {
      return (
        <input
          type="checkbox"
          checked={Boolean(line.IsWaste)}
          disabled={readOnly}
          onChange={(e) => updateLine(line._id, { IsWaste: e.target.checked })}
        />
      )
    }

    if (col.readonly || col.key === 'InvDocLNo') {
      const val = line[col.key]
      return col.numeric ? formatNumber(val) : val || ''
    }

    return (
      <input
        ref={col.key === 'Qty' ? (el) => { qtyRefs.current[line._id] = el } : undefined}
        className="form-field__input"
        type={col.numeric ? 'number' : 'text'}
        value={line[col.key] ?? ''}
        disabled={readOnly}
        onChange={(e) => updateLine(line._id, { [col.key]: e.target.value })}
        title={rowErr[col.key] || ''}
      />
    )
  }

  return (
    <section className="form-section form-section--ajv-detail purchase-detail-section">
      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder="Search lines…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="grid-toolbar__actions">
          {allowAddDelete && !readOnly && (
            <Button type="button" variant="ghost" onClick={addLine}>
              + Add line
            </Button>
          )}
        </div>
      </div>

      {lineErrors._form && (
        <p className="form-field__error ajv-accounts-error">{lineErrors._form}</p>
      )}
      {itemsError && (
        <p className="form-field__error ajv-accounts-error">{itemsError}</p>
      )}

      <div className="table-wrapper" ref={gridRef}>
        <table className="data-table ajv-detail-table purchase-detail-table">
          <thead>
            <tr>
              {allowAddDelete && !readOnly && <th className="purchase-detail-table__actions"> </th>}
              {visibleColumns.map((col) => (
                <th key={col.key} style={col.width ? { minWidth: col.width } : undefined}>
                  {col.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredLines.map((line) => (
              <tr
                key={line._id}
                className={isBlankLine(line) ? 'purchase-detail-table__row--draft' : undefined}
              >
                {allowAddDelete && !readOnly && (
                  <td className="purchase-detail-table__actions">
                    <div className="purchase-line-actions">
                      <button
                        type="button"
                        title="Clear line"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={(e) => handleActionClick(e, () => clearLine(line))}
                      >
                        Clear
                      </button>
                      {!isTrailingBlankLine(line, displayLines) && (
                        <button
                          type="button"
                          title="Delete line"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={(e) => handleActionClick(e, () => deleteLine(line))}
                        >
                          Del
                        </button>
                      )}
                    </div>
                  </td>
                )}
                {visibleColumns.map((col) => (
                  <td key={col.key} className={col.numeric ? 'purchase-cell--num' : ''}>
                    {renderCell(line, col)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              {allowAddDelete && !readOnly && <td />}
              {visibleColumns.map((col) => (
                <td key={col.key} className="purchase-cell--num">
                  {columnSums[col.key] != null ? formatNumber(columnSums[col.key]) : ''}
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
      </div>

      {!readOnly && (
        <p className="form-hint purchase-detail-hint">
          Select an item, enter quantity, then continue to the next line. A blank line is always kept
          at the bottom for quick entry.
        </p>
      )}
    </section>
  )
}
