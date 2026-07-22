import { useMemo, useState } from 'react'
import { formatDate, formatNumber } from '../../../utils/formatters'
import Button from '../../../components/common/Button'

const LEDGER_COLUMNS = [
  { key: 'TrnNo', label: 'Trn No' },
  { key: 'TrnDate', label: 'Date', format: 'date' },
  { key: 'Remarks', label: 'Remats' },
  { key: 'FYName', label: 'Year' },
  { key: 'TTName', label: 'Transaction' },
  { key: 'CurName', label: 'Currency' },
  { key: 'GLCL4Name', label: 'Account' },
  { key: 'IMCL4Code', label: 'Item' },
  { key: 'GroupName', label: 'Group' },
  { key: 'UnitName', label: 'Unit' },
  { key: 'GradeName', label: 'Grade' },
  { key: 'BatchNo', label: 'Batch No' },
  { key: 'LotNo', label: 'Lot No' },
  { key: 'SrNo', label: 'Sr No' },
  { key: 'DeptName', label: 'Department' },
  { key: 'ShopName', label: 'Shop' },
  { key: 'EmpName', label: 'Employee' },
  { key: 'PriceSales', label: 'Sales Price', num: true },
  { key: 'PricePurchase', label: 'Purchase Price', num: true },
  { key: 'QtyOP', label: 'Quantity Open', num: true },
  { key: 'QtyR', label: 'Quantity Received', num: true },
  { key: 'QtyI', label: 'Quantity Issue', num: true },
  { key: 'QtyCL', label: 'Quantity Balance', num: true },
  { key: 'Rate', label: 'Rate', num: true },
  { key: 'AmtOP', label: 'Amount Open', num: true },
  { key: 'AmtR', label: 'Amount Received', num: true },
  { key: 'AmtI', label: 'Amount Issue', num: true },
  { key: 'AmtCL', label: 'Amount Balance', num: true },
]

const PAGE_SIZES = [20, 50, 100]

function renderCell(row, col) {
  const val = row[col.key]
  if (col.format === 'date') return formatDate(val)
  if (col.num) return formatNumber(val)
  return val ?? ''
}

function sumColumn(rows, key) {
  return rows.reduce((s, r) => s + (Number(r[key]) || 0), 0)
}

export default function ItemLedgerBodyView({ rows }) {
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return rows
    return rows.filter((row) =>
      LEDGER_COLUMNS.map((c) => String(row[c.key] ?? '').toLowerCase())
        .join(' ')
        .includes(term)
    )
  }, [rows, search])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageRows = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize)

  const footerSums = useMemo(() => {
    const sums = {}
    LEDGER_COLUMNS.filter((c) => c.num).forEach((c) => {
      sums[c.key] = sumColumn(filtered, c.key)
    })
    return sums
  }, [filtered])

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
              {LEDGER_COLUMNS.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {pageRows.map((row, idx) => (
              <tr key={`${row.TrnNo}-${row.TrnDate}-${idx}`}>
                {LEDGER_COLUMNS.map((col) => (
                  <td key={col.key} className={col.num ? 'num' : ''}>
                    {renderCell(row, col)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr className="item-report-table__footer">
              <td>Count: {filtered.length}</td>
              {LEDGER_COLUMNS.slice(1).map((col) => (
                <td key={col.key} className={col.num ? 'num' : ''}>
                  {col.num ? formatNumber(footerSums[col.key]) : ''}
                </td>
              ))}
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
          <Button
            type="button"
            variant="ghost"
            className="btn--sm"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="grid-pagination__page">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            type="button"
            variant="ghost"
            className="btn--sm"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  )
}
