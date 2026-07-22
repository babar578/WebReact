import { useCallback, useEffect, useMemo, useRef, useState, Fragment } from 'react'
import Button from '../../components/common/Button'
import LookupCombobox from '../../components/common/LookupCombobox'
import { emptyVoucherLine, nextLineNumber, sumLineAmounts, formatAccountLabel } from '../../models/VoucherModel'
import { MAX_AMOUNT } from './VoucherFormFields'
import { formatNumber } from '../../utils/formatters'

const ALL_COLUMNS = [
  { key: 'VrLNo', label: 'Line #', width: '70px', alwaysVisible: true },
  { key: 'GLCL4Code', label: 'Account', width: '180px' },
  { key: 'Narration', label: 'Narration', width: '200px' },
  { key: 'AmtDR', label: 'Debit', width: '110px', cellClass: 'ajv-cell--debit' },
  { key: 'AmtCR', label: 'Credit', width: '110px', cellClass: 'ajv-cell--credit' },
  { key: 'DeptCode', label: 'Department', width: '150px' },
  { key: 'EmpCode', label: 'Employee', width: '150px' },
  { key: 'ChqNo', label: 'Cheque. #', width: '110px' },
  { key: 'ChqDate', label: 'Date', width: '120px' },
  { key: 'InvNo', label: 'Invoice #', width: '110px' },
  { key: 'InvDate', label: 'Date', width: '120px' },
]

const PAGE_SIZE_OPTIONS = [10, 25, 50, 100]
const NARRATION_MAX = 500

function validateLine(line, amountEntry = 'both') {
  const errors = {}
  if (!Number(line.GLCL4Code)) errors.GLCL4Code = 'Account required'
  if (!line.Narration?.trim()) errors.Narration = 'Narration required'
  else if (line.Narration.length > NARRATION_MAX) {
    errors.Narration = `Max ${NARRATION_MAX} characters`
  }

  const dr = Number(line.AmtDR) || 0
  const cr = Number(line.AmtCR) || 0

  if (amountEntry === 'debit') {
    if (dr <= 0) errors.AmtDR = 'Debit amount should be greater than 0'
    if (cr > 0) errors.AmtCR = 'Credit must be zero'
  } else if (amountEntry === 'credit') {
    if (cr <= 0) errors.AmtCR = 'Credit amount should be greater than 0'
    if (dr > 0) errors.AmtDR = 'Debit must be zero'
  } else {
    if (dr > 0 && cr > 0) errors.AmtDR = 'Enter debit OR credit, not both'
    if (dr <= 0 && cr <= 0) errors.AmtDR = 'Debit or credit amount required'
  }

  if (dr > MAX_AMOUNT || cr > MAX_AMOUNT) errors.AmtDR = `Max amount ${MAX_AMOUNT}`

  return errors
}

function draftErrorSummary(errors) {
  return Object.values(errors).filter(Boolean).join(' · ')
}

/**
 * Section 2 — Voucher detail grid with inline editing, lookups, and footer totals.
 */
export default function VoucherLineGrid({
  lines,
  onChange,
  accountOptions = [],
  departmentOptions = [],
  employeeOptions = [],
  lookupsLoading = false,
  accountsLoading = false,
  accountsError = null,
  onRetryAccounts,
  departmentsError = null,
  employeesError = null,
  deptEmpLoading = false,
  onRetryDeptEmp,
  readOnly = false,
  lineErrors = {},
  amountEntry = 'both',
  embedded = false,
  defaultPageSize = 25,
}) {
  const [search, setSearch] = useState('')
  const [columnFilter, setColumnFilter] = useState('')
  const [groupBy, setGroupBy] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(defaultPageSize)
  const [visibleCols, setVisibleCols] = useState(() =>
    Object.fromEntries(ALL_COLUMNS.map((c) => [c.key, true]))
  )
  const [editingId, setEditingId] = useState(null)
  const [draft, setDraft] = useState(null)
  const [draftErrors, setDraftErrors] = useState({})
  const [showColChooser, setShowColChooser] = useState(false)
  const gridRef = useRef(null)

  const columns = useMemo(() => {
    let cols = ALL_COLUMNS.filter((c) => c.alwaysVisible || visibleCols[c.key] !== false)
    if (amountEntry === 'debit') {
      cols = cols.filter((c) => c.key !== 'AmtCR')
    } else if (amountEntry === 'credit') {
      cols = cols.filter((c) => c.key !== 'AmtDR')
    }
    return cols
  }, [visibleCols, amountEntry])

  const filtered = useMemo(() => {
    let rows = lines
    const term = search.trim().toLowerCase()
    if (term) {
      rows = rows.filter((row) =>
        Object.values(row)
          .map((v) => String(v ?? '').toLowerCase())
          .join(' ')
          .includes(term)
      )
    }
    if (columnFilter.trim()) {
      const cf = columnFilter.trim().toLowerCase()
      rows = rows.filter((row) =>
        Object.values(row)
          .map((v) => String(v ?? '').toLowerCase())
          .join(' ')
          .includes(cf)
      )
    }
    return rows
  }, [lines, search, columnFilter])

  const grouped = useMemo(() => {
    if (!groupBy) return [{ key: '', label: '', rows: filtered }]
    const map = new Map()
    filtered.forEach((row) => {
      const val = row[groupBy] ?? ''
      const label = String(val || '(blank)')
      if (!map.has(label)) map.set(label, [])
      map.get(label).push(row)
    })
    return [...map.entries()].map(([label, rows]) => ({ key: label, label, rows }))
  }, [filtered, groupBy])

  const flatPageRows = useMemo(() => {
    if (groupBy) return filtered
    const start = (page - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, groupBy, page, pageSize])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const totals = sumLineAmounts(lines)
  const unbalanced = amountEntry === 'both' && !totals.balanced
  const amountTotal =
    amountEntry === 'credit' ? totals.credit : amountEntry === 'debit' ? totals.debit : null

  const startEdit = useCallback((line) => {
    if (readOnly) return
    setEditingId(line._id)
    setDraft({ ...line })
    setDraftErrors({})
  }, [readOnly])

  const cancelEdit = useCallback(() => {
    setEditingId(null)
    setDraft(null)
    setDraftErrors({})
  }, [])

  const saveEdit = useCallback(() => {
    if (!draft) return
    const errors = validateLine(draft, amountEntry)
    if (Object.keys(errors).length > 0) {
      setDraftErrors(errors)
      return
    }

    const exists = lines.some((l) => l._id === draft._id)
    const nextLines = exists
      ? lines.map((l) => (l._id === draft._id ? { ...draft } : l))
      : [...lines, { ...draft }]

    onChange(nextLines)
    setEditingId(null)
    setDraft(null)
    setDraftErrors({})
  }, [draft, lines, onChange, amountEntry])

  const handleAddRow = () => {
    const newLine = emptyVoucherLine({ VrLNo: nextLineNumber(lines) })
    onChange([...lines, newLine])
    startEdit(newLine)
  }

  const handleDeleteRow = (id) => {
    onChange(lines.filter((l) => l._id !== id))
    if (editingId === id) cancelEdit()
  }

  const updateDraft = (field, value) => {
    setDraftErrors((prev) => {
      const next = { ...prev, [field]: undefined }
      if (field === 'AmtDR' || field === 'AmtCR') next.AmtDR = undefined
      return next
    })
    setDraft((prev) => {
      const next = { ...prev, [field]: value }
      if (field === 'AmtDR' && value) next.AmtCR = ''
      if (field === 'AmtCR' && value) next.AmtDR = ''
      return next
    })
  }

  const patchDraft = (patch) => {
    setDraftErrors((prev) => {
      const next = { ...prev }
      Object.keys(patch).forEach((key) => {
        next[key] = undefined
      })
      if ('AmtDR' in patch || 'AmtCR' in patch) next.AmtDR = undefined
      return next
    })
    setDraft((prev) => ({ ...prev, ...patch }))
  }

  const handleKeyDown = (e, rowIndex, colKey) => {
    if (!['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return
    e.preventDefault()
    const inputs = gridRef.current?.querySelectorAll('input, select, textarea')
    if (!inputs?.length) return
    const idx = [...inputs].indexOf(e.target)
    if (idx < 0) return
    let next = idx
    if (e.key === 'ArrowRight') next = Math.min(inputs.length - 1, idx + 1)
    if (e.key === 'ArrowLeft') next = Math.max(0, idx - 1)
    if (e.key === 'ArrowDown') next = Math.min(inputs.length - 1, idx + 3)
    if (e.key === 'ArrowUp') next = Math.max(0, idx - 3)
    inputs[next]?.focus()
  }

  useEffect(() => {
    setPage(1)
  }, [search, columnFilter, pageSize])

  const accountSelectLoading = lookupsLoading || accountsLoading
  const deptEmpSelectLoading = lookupsLoading || deptEmpLoading

  const renderLookupCell = (
    line,
    field,
    options,
    nameField,
    {
      emptyLabel = 'No options',
      selectLabel = 'Select...',
      loading = lookupsLoading,
      searchPlaceholder = 'Search description...',
    } = {}
  ) => {
    const isEdit = editingId === line._id
    const row = isEdit ? draft : line
    const code = Number(row[field]) || 0

    if (!isEdit) {
      const opt = options.find((o) => Number(o.code) === code)
      if (opt?.label) return opt.label
      if (field === 'GLCL4Code') {
        return formatAccountLabel(code, row.GLCL4Name, row.GLCL4Abbr) || (code ? `#${code}` : '—')
      }
      return row[nameField] || (code ? `#${code}` : '—')
    }

    return (
      <LookupCombobox
        compact
        name={field}
        value={code}
        options={options}
        loading={loading}
        placeholder={selectLabel}
        emptyLabel={emptyLabel}
        searchPlaceholder={searchPlaceholder}
        displayName={field === 'GLCL4Code' ? formatAccountLabel(code, row.GLCL4Name, row.GLCL4Abbr) || row.GLCL4Name : row[nameField]}
        onSelect={({ code: nextCode, name, option }) => {
          const patch = { [field]: nextCode, [nameField]: name || '' }
          if (field === 'GLCL4Code') patch.GLCL4Abbr = option?.abbr || ''
          patchDraft(patch)
        }}
        onKeyDown={(e) => handleKeyDown(e)}
      />
    )
  }

  const renderRow = (line) => {
    const isEdit = editingId === line._id
    const row = isEdit ? draft : line
    const rowErr = isEdit
      ? { ...lineErrors[line._id], ...draftErrors }
      : lineErrors[line._id] || {}

    return (
      <tr key={line._id} className={isEdit ? 'ajv-grid__row--editing' : ''}>
        {columns.map((col) => {
          const cellClass = col.cellClass || ''
          if (col.key === 'VrLNo') {
            return <td key={col.key}>{row.VrLNo}</td>
          }
          if (col.key === 'GLCL4Code') {
            return (
              <td key={col.key} className={cellClass}>
                {renderLookupCell(line, 'GLCL4Code', accountOptions, 'GLCL4Name', {
                  emptyLabel: 'No accounts — check COA Level 4',
                  selectLabel: 'Select account...',
                  loading: accountSelectLoading,
                  searchPlaceholder: 'Search account (code / name)...',
                })}
                {rowErr.GLCL4Code && <span className="ajv-grid__err">{rowErr.GLCL4Code}</span>}
              </td>
            )
          }
          if (col.key === 'Narration') {
            return (
              <td key={col.key}>
                {isEdit ? (
                  <>
                    <textarea
                      className={`form-field__input ajv-grid-input${rowErr.Narration ? ' ajv-grid-input--error' : ''}`}
                      rows={2}
                      maxLength={NARRATION_MAX}
                      value={row.Narration}
                      onChange={(e) => updateDraft('Narration', e.target.value)}
                      onKeyDown={handleKeyDown}
                    />
                    {rowErr.Narration && <span className="ajv-grid__err">{rowErr.Narration}</span>}
                  </>
                ) : (
                  row.Narration || '—'
                )}
              </td>
            )
          }
          if (col.key === 'AmtDR' || col.key === 'AmtCR') {
            return (
              <td key={col.key} className={cellClass}>
                {isEdit ? (
                  <>
                    <input
                      type="number"
                      step="any"
                      min="0"
                      className={`form-field__input ajv-grid-input ajv-grid-input--amount${rowErr.AmtDR ? ' ajv-grid-input--error' : ''}`}
                      value={row[col.key]}
                      onChange={(e) => updateDraft(col.key, e.target.value)}
                      onKeyDown={handleKeyDown}
                    />
                    {rowErr.AmtDR && col.key === 'AmtDR' && (
                      <span className="ajv-grid__err">{rowErr.AmtDR}</span>
                    )}
                  </>
                ) : (
                  formatNumber(row[col.key], '')
                )}
              </td>
            )
          }
          if (col.key === 'DeptCode') {
            return (
              <td key={col.key}>
                {renderLookupCell(line, 'DeptCode', departmentOptions, 'DeptName', {
                  emptyLabel: departmentsError ? 'Departments unavailable' : 'No departments',
                  selectLabel: 'Select department...',
                  loading: deptEmpSelectLoading,
                  searchPlaceholder: 'Search department...',
                })}
              </td>
            )
          }
          if (col.key === 'EmpCode') {
            return (
              <td key={col.key}>
                {renderLookupCell(line, 'EmpCode', employeeOptions, 'EmpName', {
                  emptyLabel: employeesError ? 'Employees unavailable' : 'No employees',
                  selectLabel: 'Select employee...',
                  loading: deptEmpSelectLoading,
                  searchPlaceholder: 'Search employee...',
                })}
              </td>
            )
          }
          if (col.key === 'ChqNo') {
            return (
              <td key={col.key}>
                {isEdit ? (
                  <input
                    className="form-field__input ajv-grid-input"
                    value={row.ChqNo}
                    onChange={(e) => updateDraft('ChqNo', e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                ) : (
                  row.ChqNo || '—'
                )}
              </td>
            )
          }
          if (col.key === 'ChqDate') {
            const enabled = Boolean(row.ChqNo?.trim())
            return (
              <td key={col.key}>
                {isEdit ? (
                  <input
                    type="date"
                    className="form-field__input ajv-grid-input"
                    value={row.ChqDate}
                    disabled={!enabled}
                    onChange={(e) => updateDraft('ChqDate', e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                ) : (
                  row.ChqDate || '—'
                )}
              </td>
            )
          }
          if (col.key === 'InvNo') {
            return (
              <td key={col.key}>
                {isEdit ? (
                  <input
                    className="form-field__input ajv-grid-input"
                    value={row.InvNo}
                    onChange={(e) => updateDraft('InvNo', e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                ) : (
                  row.InvNo || '—'
                )}
              </td>
            )
          }
          if (col.key === 'InvDate') {
            const enabled = Boolean(row.InvNo?.trim())
            return (
              <td key={col.key}>
                {isEdit ? (
                  <input
                    type="date"
                    className="form-field__input ajv-grid-input"
                    value={row.InvDate}
                    disabled={!enabled}
                    onChange={(e) => updateDraft('InvDate', e.target.value)}
                    onKeyDown={handleKeyDown}
                  />
                ) : (
                  row.InvDate || '—'
                )}
              </td>
            )
          }
          return <td key={col.key}>—</td>
        })}
        {!readOnly && (
          <td className="data-table__actions ajv-row-actions">
            {isEdit ? (
              <>
                <button type="button" className="btn btn--success btn--sm" onClick={saveEdit}>
                  Save
                </button>
                <button type="button" className="btn btn--danger btn--sm" onClick={cancelEdit}>
                  Cancel
                </button>
              </>
            ) : (
              <>
                <button type="button" className="btn btn--primary btn--sm" onClick={() => startEdit(line)}>
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn--danger btn--sm"
                  onClick={() => handleDeleteRow(line._id)}
                >
                  Delete
                </button>
              </>
            )}
          </td>
        )}
      </tr>
    )
  }

  const displayGroups = groupBy
    ? grouped
    : [{ key: '', label: '', rows: flatPageRows }]

  const Shell = embedded ? 'div' : 'section'
  const shellClass = embedded
    ? 'ajv-line-grid ajv-line-grid--embedded'
    : 'form-section ajv-line-grid form-section--ajv-panel form-section--ajv-detail'

  return (
    <Shell className={shellClass}>
      {!embedded && <h2 className="form-section__title form-section__title--reverse">Detail</h2>}

      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder="Search lines..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <input
          type="search"
          className="form-field__input ajv-grid-filter"
          placeholder="Column filter..."
          value={columnFilter}
          onChange={(e) => setColumnFilter(e.target.value)}
        />
        <div className="grid-toolbar__actions">
          <label className="ajv-grid__group-label">
            Group by
            <select
              className="form-field__input"
              value={groupBy}
              onChange={(e) => setGroupBy(e.target.value)}
            >
              <option value="">None</option>
              {ALL_COLUMNS.filter((c) => c.key !== 'VrLNo').map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
          <Button type="button" variant="ghost" onClick={() => setShowColChooser((v) => !v)}>
            Columns
          </Button>
          {!readOnly && (
            <Button type="button" onClick={handleAddRow}>
              Add Line
            </Button>
          )}
        </div>
      </div>

      {Object.keys(draftErrors).length > 0 && (
        <div className="alert alert--error ajv-line-save-hint" role="alert">
          Cannot save line: {draftErrorSummary(draftErrors)}. Account, narration, and a debit or
          credit amount are required.
        </div>
      )}

      {(departmentsError || employeesError) && (
        <div className="alert alert--error ajv-accounts-error">
          <span>
            {departmentsError && `Departments: ${departmentsError}`}
            {departmentsError && employeesError ? ' · ' : ''}
            {employeesError && `Employees: ${employeesError}`}
          </span>
          {onRetryDeptEmp && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={deptEmpLoading}
              onClick={onRetryDeptEmp}
            >
              {deptEmpLoading ? 'Loading...' : 'Retry dept / emp'}
            </button>
          )}
        </div>
      )}

      {accountsError && (
        <div className="alert alert--error ajv-accounts-error">
          <span>{accountsError}</span>
          {onRetryAccounts && (
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={accountsLoading}
              onClick={onRetryAccounts}
            >
              {accountsLoading ? 'Loading accounts...' : 'Retry load accounts'}
            </button>
          )}
        </div>
      )}
      {accountsLoading && !accountsError && (
        <p className="form-hint form-hint--muted">Loading GL accounts…</p>
      )}

      {showColChooser && (
        <div className="ajv-col-chooser">
          {ALL_COLUMNS.filter((c) => !c.alwaysVisible).map((c) => (
            <label key={c.key} className="checkbox-field">
              <input
                type="checkbox"
                checked={visibleCols[c.key] !== false}
                onChange={(e) =>
                  setVisibleCols((prev) => ({ ...prev, [c.key]: e.target.checked }))
                }
              />
              {c.label}
            </label>
          ))}
        </div>
      )}

      <div className="table-wrapper" ref={gridRef}>
        <table className="data-table ajv-detail-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className={col.cellClass || undefined}
                  style={{ minWidth: col.width }}
                >
                  {col.label}
                </th>
              ))}
              {!readOnly && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {displayGroups.map((group) => (
              <Fragment key={group.key || 'all'}>
                {group.label && (
                  <tr className="ajv-grid__group-row">
                    <td colSpan={columns.length + (readOnly ? 0 : 1)}>
                      <strong>{group.label}</strong> ({group.rows.length})
                    </td>
                  </tr>
                )}
                {group.rows.map((line) => renderRow(line))}
              </Fragment>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={columns.length + (readOnly ? 0 : 1)} className="ajv-grid__empty">
                  No data to display
                </td>
              </tr>
            )}
          </tbody>
          <tfoot className={`ajv-grid__footer ${unbalanced ? 'ajv-grid__footer--error' : ''}`}>
            <tr>
              <td
                colSpan={
                  columns.findIndex((c) => c.key === 'AmtDR' || c.key === 'AmtCR') >= 0
                    ? columns.findIndex((c) => c.key === 'AmtDR' || c.key === 'AmtCR')
                    : 1
                }
              >
                <strong>Count: {lines.length}</strong>
              </td>
              {amountEntry === 'both' ? (
                <>
                  <td className="ajv-cell--debit">
                    <strong>Debit: {formatNumber(totals.debit, '0')}</strong>
                  </td>
                  <td className="ajv-cell--credit">
                    <strong>Credit: {formatNumber(totals.credit, '0')}</strong>
                  </td>
                  <td colSpan={Math.max(1, columns.length - 3 + (readOnly ? 0 : 1))}>
                    {unbalanced && (
                      <span className="ajv-grid__unbalanced">Debit and credit totals do not match</span>
                    )}
                  </td>
                </>
              ) : (
                <>
                  <td className={amountEntry === 'debit' ? 'ajv-cell--debit' : 'ajv-cell--credit'}>
                    <strong>
                      {amountEntry === 'debit' ? 'Debit' : 'Credit'}:{' '}
                      {formatNumber(amountTotal, '0')}
                    </strong>
                  </td>
                  <td colSpan={Math.max(1, columns.length - 2 + (readOnly ? 0 : 1))} />
                </>
              )}
            </tr>
          </tfoot>
        </table>
      </div>

      {!groupBy && filtered.length > 0 && (
        <div className="grid-pagination">
          <span className="grid-pagination__info">
            Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of{' '}
            {filtered.length}
          </span>
          <div className="grid-pagination__controls">
            <label className="grid-pagination__size">
              Rows
              <select
                value={pageSize}
                onChange={(e) => setPageSize(Number(e.target.value))}
                className="form-field__input"
              >
                {PAGE_SIZE_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </button>
            <span className="grid-pagination__page">
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </Shell>
  )
}

/** Validate all lines before save */
export function validateVoucherLines(lines, amountEntry = 'both') {
  const errors = {}
  if (!lines?.length) {
    return { _form: 'At least one detail line is required' }
  }
  lines.forEach((line) => {
    const lineErr = validateLine(line, amountEntry)
    if (Object.keys(lineErr).length > 0) errors[line._id] = lineErr
  })
  return errors
}

export { sumLineAmounts }
