import { useMemo, useState } from 'react'
import { formatNumber } from '../../../utils/formatters'
import Button from '../../../components/common/Button'
import { sortItemTrialRows, sumItemTrialAmounts } from '../../../utils/itemTrialPrintUtils'

const TRIAL_COLUMNS = [
  { key: 'FYName', label: 'Year' },
  { key: 'IMCL4Code', label: 'Item Code' },
  { key: 'IMCL3Name', label: 'Item Level (III) Name' },
  { key: 'IMCL4Name', label: 'Item Name' },
  { key: 'IMCL4Desc', label: 'Item Description' },
  { key: 'GroupName', label: 'Group' },
  { key: 'UnitName', label: 'Unit' },
  { key: 'GradeName', label: 'Grade' },
  { key: 'BatchNo', label: 'Batch No' },
  { key: 'LotNo', label: 'Lot No' },
  { key: 'SrNo', label: 'Sr No' },
  { key: 'QtyCL', label: 'Quantity Balance', num: true },
  { key: 'AmtOP', label: 'Amount Open', num: true },
  { key: 'AmtR', label: 'Amount Received', num: true },
  { key: 'AmtI', label: 'Amount Issue', num: true },
  { key: 'AmtCL', label: 'Amount Balance', num: true },
]

const PAGE_SIZES = [20, 50, 100]

export default function ItemTrialBodyView({ rows }) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [search, setSearch] = useState('')

  const sorted = useMemo(() => sortItemTrialRows(rows), [rows])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return sorted
    return sorted.filter((row) =>
      TRIAL_COLUMNS.map((c) => String(row[c.key] ?? '').toLowerCase())
        .join(' ')
        .includes(term)
    )
  }, [sorted, search])

  const totals = useMemo(() => sumItemTrialAmounts(filtered), [filtered])
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageRows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  return (
    <div className="item-report-grid">
      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder="Search..."
          value={search}
          onChange={(e) => {
            setSearch(e.target.value)
            setPage(1)
          }}
        />
      </div>

      <div className="table-wrapper">
        <table className="data-table item-report-table">
          <thead>
            <tr>
              {TRIAL_COLUMNS.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row, idx) => (
              <tr key={`${row.IMCL4Code}-${idx}`}>
                {TRIAL_COLUMNS.map((col) => (
                  <td key={col.key} className={col.num ? 'num' : ''}>
                    {col.num ? formatNumber(row[col.key]) : row[col.key] ?? ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="item-report-table__footer">
              <td colSpan={11}>Count: {filtered.length}</td>
              <td className="num">{formatNumber(totals.qtyCL)}</td>
              <td className="num">{formatNumber(totals.amtOP)}</td>
              <td className="num">{formatNumber(totals.amtR)}</td>
              <td className="num">{formatNumber(totals.amtI)}</td>
              <td className="num">{formatNumber(totals.amtCL)}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <div className="grid-pagination">
        <span className="grid-pagination__info">
          Showing {filtered.length ? (currentPage - 1) * pageSize + 1 : 0}–
          {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length}
        </span>
        <div className="grid-pagination__controls">
          <label className="grid-pagination__size">
            Rows
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value))
                setPage(1)
              }}
              className="form-field__input"
            >
              {PAGE_SIZES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
              <option value={filtered.length || 1}>All</option>
            </select>
          </label>
          <Button type="button" variant="ghost" className="btn--sm" disabled={currentPage <= 1} onClick={() => setPage((p) => p - 1)}>
            Previous
          </Button>
          <span className="grid-pagination__page">Page {currentPage} of {totalPages}</span>
          <Button type="button" variant="ghost" className="btn--sm" disabled={currentPage >= totalPages} onClick={() => setPage((p) => p + 1)}>
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}
