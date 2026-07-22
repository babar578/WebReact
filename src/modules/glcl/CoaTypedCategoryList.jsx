import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useGlcl3List } from '../../hooks/useGlcl3'
import {
  coaTypedRoutes,
  getCoaAccountTypeConfig,
} from '../../constants/coaAccountTypes'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import Button from '../../components/common/Button'
import { formatBoolean, formatText } from '../../utils/formatters'
import { exportToCsv, exportToExcel } from '../../utils/gridExport'
import CoaPrintToolbarButton from '../reports/components/CoaPrintToolbarButton'
import { GLCL3_PRINT_COLUMNS } from '../reports/config/coaPrintColumns'

const PAGE_SIZE_OPTIONS = [20, 50, 100]

const SORTABLE_COLUMNS = [
  { key: 'GLCL2Name', label: 'Parent (L2)' },
  { key: 'GLCL3Code', label: 'Code' },
  { key: 'GLCL3Name', label: 'Name' },
  { key: 'GLCL3Abbr', label: 'Abbr' },
  { key: 'GLCL3Type', label: 'Type' },
  { key: 'IsActive', label: 'Active' },
  { key: 'IsLocked', label: 'Locked' },
]

const EXPORT_COLUMNS = [
  { key: 'GLCL2Name', label: 'Parent (L2)' },
  { key: 'GLCL3Code', label: 'Code' },
  { key: 'GLCL3Name', label: 'Name' },
  { key: 'GLCL3Abbr', label: 'Abbr' },
  { key: 'GLCL3Type', label: 'Type' },
  { key: 'IsActive', label: 'Active' },
  { key: 'IsLocked', label: 'Locked' },
]

/**
 * One reusable Level-III category list for VENDOR / CUSTOMER / BANK / CASH.
 * Does NOT create/edit L3 — only navigates to L4 accounts under the selected category.
 */
export default function CoaTypedCategoryList() {
  const { accountSlug } = useParams()
  const navigate = useNavigate()
  const config = getCoaAccountTypeConfig(accountSlug)

  const { rows, loading, error, refresh } = useGlcl3List()
  const [search, setSearch] = useState('')
  const [sortKey, setSortKey] = useState('GLCL3Code')
  const [sortDir, setSortDir] = useState('asc')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(20)

  const typedRows = useMemo(() => {
    if (!config) return []
    return (rows || []).filter(
      (r) => String(r.GLCL3Type || '').toUpperCase() === config.type
    )
  }, [rows, config])

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    let list = typedRows.map((r) => ({
      ...r,
      GLCL2Name: r.GLCL2Name || r.GLCL2NameXX || '',
    }))

    if (term) {
      list = list.filter((row) =>
        [
          row.GLCL2Name,
          row.GLCL3Code,
          row.GLCL3Name,
          row.GLCL3Abbr,
          row.GLCL3Type,
        ]
          .map((v) => String(v ?? '').toLowerCase())
          .join(' ')
          .includes(term)
      )
    }

    list = [...list].sort((a, b) => {
      let av = a[sortKey]
      let bv = b[sortKey]
      if (sortKey === 'GLCL3Code' || sortKey === 'IsActive' || sortKey === 'IsLocked') {
        av = sortKey === 'GLCL3Code' ? Number(av) || 0 : av ? 1 : 0
        bv = sortKey === 'GLCL3Code' ? Number(bv) || 0 : bv ? 1 : 0
      } else {
        av = String(av ?? '').toLowerCase()
        bv = String(bv ?? '').toLowerCase()
      }
      if (av < bv) return sortDir === 'asc' ? -1 : 1
      if (av > bv) return sortDir === 'asc' ? 1 : -1
      return 0
    })

    return list
  }, [typedRows, search, sortKey, sortDir])

  useEffect(() => {
    setPage(1)
  }, [search, pageSize, accountSlug])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const pageRows = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filtered.slice(start, start + pageSize)
  }, [filtered, currentPage, pageSize])

  const handleSort = useCallback((key) => {
    setSortKey((prev) => {
      if (prev === key) {
        setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
        return prev
      }
      setSortDir('asc')
      return key
    })
    setPage(1)
  }, [])

  const openAccounts = (row) => {
    navigate(coaTypedRoutes(config.slug).accounts(row.GLCL3Code))
  }

  const sortIndicator = (key) => {
    if (sortKey !== key) return ''
    return sortDir === 'asc' ? ' ▲' : ' ▼'
  }

  const rowClassName = (row) => {
    const classes = ['data-table__row--clickable']
    if (!row.IsActive) classes.push('data-table__row--inactive')
    if (config.rowTint === 'customer' && row.IsActive) {
      classes.push('data-table__row--coa-customer')
    }
    return classes.join(' ')
  }

  if (!config) {
    return <Navigate to="/dashboard" replace />
  }

  return (
    <div className="page">
      <header className="page__header page__header--row">
        <div>
          <h1>{config.title}</h1>
          <p>
            Level III categories filtered by <strong>{config.type}</strong>. Open a row to
            manage Level IV accounts (tSTG_GLCL4). Category create/edit is only on full COA
            Level 3.
          </p>
        </div>
      </header>

      <div className="grid-toolbar">
        <input
          type="search"
          className="grid-toolbar__search form-field__input"
          placeholder={`Search ${config.title.toLowerCase()}...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <Button type="button" variant="ghost" onClick={refresh} disabled={loading}>
          Refresh
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={loading || filtered.length === 0}
          onClick={() => exportToCsv(`${config.slug}.csv`, EXPORT_COLUMNS, filtered)}
        >
          Export CSV
        </Button>
        <Button
          type="button"
          variant="ghost"
          disabled={loading || filtered.length === 0}
          onClick={() => exportToExcel(`${config.slug}.xls`, EXPORT_COLUMNS, filtered)}
        >
          Export Excel
        </Button>
        <CoaPrintToolbarButton
          title={config.title}
          columns={GLCL3_PRINT_COLUMNS}
          rows={filtered}
          disabled={loading}
        />
      </div>

      {loading && <PageLoader message={`Loading ${config.title.toLowerCase()}...`} />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && typedRows.length === 0 && (
        <EmptyState
          message={`No ${config.type} Level III categories found. Create them under Chart Of Account → Level 3.`}
        />
      )}
      {!loading && !error && typedRows.length > 0 && filtered.length === 0 && (
        <EmptyState message="No rows match your search." />
      )}

      {!loading && !error && pageRows.length > 0 && (
        <>
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  {SORTABLE_COLUMNS.map(({ key, label }) => (
                    <th key={key}>
                      <button
                        type="button"
                        className="data-table__sort-btn"
                        onClick={() => handleSort(key)}
                      >
                        {label}
                        {sortIndicator(key)}
                      </button>
                    </th>
                  ))}
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((row) => (
                  <tr
                    key={row.GLCL3Code}
                    className={rowClassName(row)}
                    onDoubleClick={() => openAccounts(row)}
                    title="Double-click to manage Level IV accounts"
                  >
                    <td>{formatText(row.GLCL2Name || row.GLCL2NameXX)}</td>
                    <td>{formatText(row.GLCL3Code)}</td>
                    <td>{formatText(row.GLCL3Name)}</td>
                    <td>{formatText(row.GLCL3Abbr)}</td>
                    <td>{formatText(row.GLCL3Type)}</td>
                    <td>
                      <span className={`badge ${row.IsActive ? 'badge--success' : 'badge--muted'}`}>
                        {formatBoolean(row.IsActive)}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${row.IsLocked ? 'badge--warning' : 'badge--muted'}`}>
                        {formatBoolean(row.IsLocked)}
                      </span>
                    </td>
                    <td className="data-table__actions">
                      <Link
                        className="btn btn--ghost btn--sm"
                        to={coaTypedRoutes(config.slug).accounts(row.GLCL3Code)}
                      >
                        Accounts
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid-pagination">
            <span className="grid-pagination__info">
              Showing {(currentPage - 1) * pageSize + 1}–
              {Math.min(currentPage * pageSize, filtered.length)} of {filtered.length}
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
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </button>
              <span className="grid-pagination__page">
                Page {currentPage} of {totalPages}
              </span>
              <button
                type="button"
                className="btn btn--ghost btn--sm"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
