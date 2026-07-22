import { useCallback, useMemo, useRef } from 'react'
import Button from '../../components/common/Button'
import LookupCombobox from '../../components/common/LookupCombobox'
import { formatNumber } from '../../utils/formatters'
import { emptyPurchaseLine, nextLineNumber } from '../../models/PurchaseModel'

const INVOICE_COLUMNS = [
  { key: 'SPInvLNo', label: 'L #', readonly: true, width: '52px' },
  { key: 'IMCL4Name', label: 'Item', width: '180px' },
  { key: 'UnitName', label: 'Unit', readonly: true, width: '72px' },
  { key: 'Qty', label: 'Qty', width: '72px', numeric: true },
  { key: 'QtyFOC', label: 'FOC Qty', width: '72px', numeric: true },
  { key: 'Rate', label: 'Rate', width: '88px', numeric: true },
  { key: 'Ratio', label: 'Ratio', readonly: true, numeric: true, width: '64px' },
  { key: 'xAmtGross', label: 'Gross', readonly: true, numeric: true, width: '88px' },
  { key: 'DiscPer', label: 'Disc %', width: '68px', numeric: true },
  { key: 'xDiscAmt', label: 'Disc Amt', readonly: true, numeric: true, width: '88px' },
  { key: 'xDiscAmtH', label: 'Global Disc', readonly: true, numeric: true, width: '88px' },
  { key: 'TaxPerGST', label: 'GST', readonly: true, numeric: true, width: '56px' },
  { key: 'xGSTAmt', label: 'GST Amt', readonly: true, numeric: true, width: '88px' },
  { key: 'Freight', label: 'Freight', width: '72px', numeric: true },
  { key: 'xRateBase', label: 'Net Rate', readonly: true, numeric: true, width: '80px' },
  { key: 'xAmtNet', label: 'Net Amt', readonly: true, numeric: true, width: '96px' },
  { key: 'DeptCode', label: 'Department', lookup: 'dept', width: '140px' },
  { key: 'EmpCode', label: 'Employee', lookup: 'emp', width: '140px' },
  { key: 'GradeCode', label: 'Grade', lookup: 'grade', width: '120px' },
  { key: 'BatchNo', label: 'Batch', width: '88px' },
  { key: 'LotNo', label: 'Lot', width: '72px' },
  { key: 'SrNo', label: 'Serial', width: '88px' },
  { key: 'SPInvNoFRef', label: 'Ref Doc', readonly: true, width: '100px' },
]

const RETURN_EXTRA = [
  { key: 'xQtyBal', label: 'Qty Bal', readonly: true, width: '72px', numeric: true },
  { key: 'QtyCleared', label: 'Qty Rtn', width: '80px', numeric: true },
]

function lineRatio(line, totalGross) {
  const gross = Number(line.xAmtGross) || 0
  if (!totalGross) return 0
  return Math.round((gross / totalGross) * 10000) / 100
}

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
    const next = { ...line, SPInvLNo: seq }
    seq += 1
    return next
  })
}

function ensureTrailingBlankLine(rows) {
  if (!rows.length || !isBlankLine(rows[rows.length - 1])) {
    return [...rows, emptyPurchaseLine({ SPInvLNo: nextLineNumber(rows) })]
  }
  return rows
}

export default function PurchaseLineGrid({
  lines,
  onChange,
  lookups,
  lineErrors = {},
  readOnly = false,
  isReturn = false,
  allowAddDelete = true,
  gridSearch = '',
  onGridSearchChange,
}) {
  const {
    items = [],
    taxes = [],
    departments = [],
    employees = [],
    grades = [],
    itemsLoading = false,
    itemsError = null,
  } = lookups || {}
  const gridRef = useRef(null)
  const qtyRefs = useRef({})

  const visibleColumns = useMemo(() => {
    if (isReturn) {
      return [
        ...INVOICE_COLUMNS.filter((c) => c.key !== 'Qty' && c.key !== 'QtyFOC'),
        ...RETURN_EXTRA,
      ]
    }
    return INVOICE_COLUMNS
  }, [isReturn])

  const totalGross = useMemo(
    () =>
      lines.reduce(
        (s, l) => s + (Number(l.IMCL4Code) > 0 ? Number(l.xAmtGross) || 0 : 0),
        0
      ),
    [lines]
  )

  const filteredLines = useMemo(() => {
    const term = gridSearch.trim().toLowerCase()
    if (!term) return lines
    return lines.filter((l) =>
      [l.IMCL4Name, l.UnitName, l.SPInvLNo, l.IMCL4Code].join(' ').toLowerCase().includes(term)
    )
  }, [lines, gridSearch])

  const columnSums = useMemo(() => {
    const sums = {}
    ;['xAmtGross', 'xDiscAmt', 'xDiscAmtH', 'xGSTAmt', 'xAmtNet', 'QtyCleared'].forEach((key) => {
      sums[key] = lines.reduce(
        (s, l) => s + (Number(l.IMCL4Code) > 0 ? Number(l[key]) || 0 : 0),
        0
      )
    })
    return sums
  }, [lines])

  const commitLines = useCallback(
    (updater, { focusLineId, focusField } = {}) => {
      const apply = (currentLines) => {
        const nextLines = typeof updater === 'function' ? updater(currentLines) : updater
        if (allowAddDelete && !readOnly && !isReturn) {
          return ensureTrailingBlankLine(nextLines)
        }
        return nextLines
      }

      onChange(apply)

      if (focusLineId && focusField) {
        requestAnimationFrame(() => {
          qtyRefs.current[`${focusLineId}-${focusField}`]?.focus()
        })
      }
    },
    [allowAddDelete, readOnly, isReturn, onChange]
  )

  const updateLine = useCallback(
    (id, patch, focusField) => {
      let focusTarget = null
      const resolvedFocus =
        focusField || (patch.IMCL4Code != null && !isReturn ? 'Qty' : undefined)

      commitLines(
        (current) =>
          current.map((l) => {
            if (l._id !== id) return l
            const updated = { ...l, ...patch }
            focusTarget = updated
            return updated
          }),
        resolvedFocus ? { focusLineId: id, focusField: resolvedFocus } : {}
      )
      return focusTarget
    },
    [commitLines, isReturn]
  )

  const replaceLine = useCallback(
    (id, nextLine) => {
      commitLines((current) => current.map((l) => (l._id === id ? nextLine : l)))
    },
    [commitLines]
  )

  const handleItemSelect = (line, { code, name, option }) => {
    const opt = option || {}
    const tax = taxes.find((t) => t.code === opt.taxCodeGst)
    updateLine(line._id, {
      IMCL4Code: code,
      IMCL4Name: name,
      IMCL4Desc: opt.desc || '',
      UnitName: opt.unitName || '',
      Rate: opt.pricePurchase || line.Rate || '',
      TaxCodeGST: opt.taxCodeGst || 0,
      TaxNameGST: opt.taxNameGst || tax?.name || '',
      TaxPerGST: tax?.per || 0,
      IsFracQtyAllow: Boolean(opt.isFracQtyAllow),
      IsSrNoRequired: Boolean(opt.isSrNoRequired),
    }, isReturn ? 'QtyCleared' : 'Qty')
  }

  const addLine = () => {
    commitLines((current) => {
      const spInvLNo = nextLineNumber(current)
      return [...current, emptyPurchaseLine({ SPInvLNo: spInvLNo })]
    })
  }

  const deleteLine = (line) => {
    if (isTrailingBlankLine(line, lines)) return

    commitLines((current) => {
      const remaining = current.filter((l) => l._id !== line._id)
      const dataLines = remaining.filter((l) => !isBlankLine(l))

      if (!dataLines.length) {
        return [emptyPurchaseLine({ SPInvLNo: 1 })]
      }

      return renumberLines(remaining)
    })
  }

  const clearLine = (line) => {
    if (isBlankLine(line)) return
    replaceLine(line._id, emptyPurchaseLine({ SPInvLNo: line.SPInvLNo }))
  }

  const handleActionClick = (e, action) => {
    e.preventDefault()
    e.stopPropagation()
    action()
  }

  const handleQtyKeyDown = (e, line) => {
    if (e.key !== 'Enter' || isReturn) return
    const qty = Number(line.Qty)
    if (!Number(line.IMCL4Code) || !qty || qty <= 0) return
    e.preventDefault()
    const idx = lines.findIndex((l) => l._id === line._id)
    const isLast = idx === lines.length - 1
    if (isLast) {
      commitLines((current) => {
        const spInvLNo = nextLineNumber(current)
        return [...current, emptyPurchaseLine({ SPInvLNo: spInvLNo })]
      })
    } else {
      const nextLine = lines[idx + 1]
      qtyRefs.current[`${nextLine._id}-IMCL4Name`]?.querySelector('button')?.focus()
    }
  }

  const isCellReadOnly = (colKey) => {
    if (readOnly) return true
    if (isReturn) return colKey !== 'QtyCleared'
    return false
  }

  const renderCell = (line, col) => {
    const ro = isCellReadOnly(col.key) || col.readonly
    const rowErr = lineErrors[`line_${line._id}`] || {}

    switch (col.key) {
      case 'IMCL4Name':
        return (
          <LookupCombobox
            compact
            className="ajv-grid-input ajv-grid-input--lookup"
            options={items}
            value={line.IMCL4Code}
            displayName={line.IMCL4Name}
            placeholder={itemsLoading ? 'Loading items…' : 'Search item…'}
            loading={itemsLoading}
            disabled={ro}
            searchPlaceholder="Search item (code / name)…"
            emptyLabel={itemsError || 'No items found'}
            onSelect={(payload) => handleItemSelect(line, payload)}
          />
        )
      case 'DeptCode':
        return (
          <LookupCombobox
            compact
            className="ajv-grid-input ajv-grid-input--lookup"
            options={departments}
            value={line.DeptCode}
            displayName={line.DeptName}
            placeholder="Department…"
            disabled={ro}
            onSelect={({ code, name }) =>
              updateLine(line._id, { DeptCode: code, DeptName: name })
            }
          />
        )
      case 'EmpCode':
        return (
          <LookupCombobox
            compact
            className="ajv-grid-input ajv-grid-input--lookup"
            options={employees}
            value={line.EmpCode}
            displayName={line.EmpName}
            placeholder="Employee…"
            disabled={ro}
            onSelect={({ code, name }) =>
              updateLine(line._id, { EmpCode: code, EmpName: name })
            }
          />
        )
      case 'GradeCode':
        return (
          <LookupCombobox
            compact
            className="ajv-grid-input ajv-grid-input--lookup"
            options={grades}
            value={line.GradeCode}
            displayName={line.GradeName}
            placeholder="Grade…"
            disabled={ro}
            onSelect={({ code, name }) =>
              updateLine(line._id, { GradeCode: code, GradeName: name })
            }
          />
        )
      case 'Ratio':
        return (
          <span className="purchase-cell--num">{formatNumber(lineRatio(line, totalGross))}</span>
        )
      case 'UnitName':
      case 'SPInvLNo':
      case 'xQtyBal':
      case 'SPInvNoFRef':
        return <span className="purchase-cell--num">{line[col.key] ?? '—'}</span>
      case 'xAmtGross':
      case 'xDiscAmt':
      case 'xDiscAmtH':
      case 'xGSTAmt':
      case 'xRateBase':
      case 'xAmtNet':
      case 'TaxPerGST':
        return <span className="purchase-cell--num">{formatNumber(line[col.key])}</span>
      case 'BatchNo':
      case 'LotNo':
      case 'SrNo':
        return (
          <>
            <input
              className={`form-field__input ajv-grid-input${
                rowErr[col.key] ? ' ajv-grid-input--error' : ''
              }`}
              value={line[col.key] ?? ''}
              readOnly={ro}
              onChange={(e) => updateLine(line._id, { [col.key]: e.target.value })}
            />
            {rowErr[col.key] && <span className="ajv-grid__err">{rowErr[col.key]}</span>}
          </>
        )
      default:
        return (
          <>
            <input
              ref={(el) => {
                qtyRefs.current[`${line._id}-${col.key}`] = el
              }}
              className={`form-field__input ajv-grid-input purchase-cell--num${
                rowErr[col.key] ? ' ajv-grid-input--error' : ''
              }`}
              type="number"
              step={col.key === 'Rate' || col.key === 'DiscPer' ? '0.01' : '1'}
              min="0"
              value={line[col.key] ?? ''}
              readOnly={ro}
              onChange={(e) => updateLine(line._id, { [col.key]: e.target.value })}
              onKeyDown={(e) => {
                if (col.key === 'Qty' || col.key === 'QtyCleared') handleQtyKeyDown(e, line)
              }}
            />
            {rowErr[col.key] && <span className="ajv-grid__err">{rowErr[col.key]}</span>}
          </>
        )
    }
  }

  return (
    <section className="form-section form-section--ajv-detail purchase-detail-section">
      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder="Search lines…"
          value={gridSearch}
          onChange={(e) => onGridSearchChange?.(e.target.value)}
        />
        <div className="grid-toolbar__actions">
          {allowAddDelete && !readOnly && !isReturn && (
            <Button type="button" variant="ghost" onClick={addLine}>
              + Add line
            </Button>
          )}
        </div>
      </div>

      {lineErrors._lines && (
        <p className="form-field__error ajv-accounts-error">{lineErrors._lines}</p>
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
            {filteredLines.map((line) => {
              const rowClasses = [
                isBlankLine(line) ? 'purchase-detail-table__row--draft' : '',
                isReturn && Number(line.QtyCleared) > 0
                  ? 'purchase-detail-table__row--return-qty'
                  : '',
              ]
                .filter(Boolean)
                .join(' ')

              return (
              <tr key={line._id} className={rowClasses || undefined}>
                {allowAddDelete && !readOnly && (
                  <td className="purchase-detail-table__actions">
                    {!isReturn && (
                      <div className="purchase-line-actions">
                        <button
                          type="button"
                          title="Clear line"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={(e) => handleActionClick(e, () => clearLine(line))}
                        >
                          Clear
                        </button>
                        {!isTrailingBlankLine(line, lines) && (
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
                    )}
                  </td>
                )}
                {visibleColumns.map((col) => (
                  <td
                    key={col.key}
                    className={col.numeric ? 'purchase-cell--num' : ''}
                    ref={col.key === 'IMCL4Name' ? (el) => { qtyRefs.current[`${line._id}-IMCL4Name`] = el } : undefined}
                  >
                    {renderCell(line, col)}
                  </td>
                ))}
              </tr>
              )
            })}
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

      {!readOnly && !isReturn && (
        <p className="form-hint purchase-detail-hint">
          Select an item, enter quantity, then press Enter to move to the next line. A blank line is
          always kept at the bottom for quick entry.
        </p>
      )}
      {!readOnly && isReturn && (
        <p className="form-hint purchase-detail-hint">
          Enter return quantity in Qty Rtn only. Available balance is shown in Qty Bal. All other
          fields are read-only. Lines with Qty Rtn &gt; 0 are highlighted.
        </p>
      )}
    </section>
  )
}
