import { useCallback, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useSessionFy } from '../../hooks/useSessionFy'
import { usePurchaseList } from '../../hooks/usePurchase'
import { getPurchaseByTranType, getPurchaseRoutes } from '../../constants/purchaseRegistry'
import { getPurchaseService } from '../../services/purchaseService'
import { getPurchaseRowStatusClass } from '../../models/PurchaseModel'
import Button from '../../components/common/Button'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import { formatBoolean, formatDate, formatNumber, formatText } from '../../utils/formatters'
import { getApiErrorMessage } from '../../utils/apiError'

/**
 * Lock / Post administration — bulk actions on posted workflow without opening each form.
 */
export default function PurchaseAdmin() {
  const { pTranType } = useParams()
  const config = getPurchaseByTranType(pTranType)
  const routes = useMemo(
    () => (config ? getPurchaseRoutes(config.pTranType) : null),
    [config]
  )
  const { user } = useAuth()
  const { showSuccess, showError } = useToast()
  const { fyCode } = useSessionFy()
  const shopCode = Number(user?.shopCode ?? user?.ShopCode ?? user?.UShopCode) || 0
  const { invoices, loading, error, refresh } = usePurchaseList(config, fyCode, shopCode)
  const service = useMemo(() => (config ? getPurchaseService(config) : null), [config])
  const [busyId, setBusyId] = useState(null)

  const runAction = useCallback(
    async (row, action) => {
      if (!service) return
      setBusyId(row.SPInvNo)
      try {
        if (action === 'lock') {
          await service.setLocked(row, true, user)
          showSuccess(`Invoice ${row.SPInvNoF} locked`)
        } else if (action === 'unlock') {
          await service.setLocked(row, false, user)
          showSuccess(`Invoice ${row.SPInvNoF} unlocked`)
        } else if (action === 'post') {
          await service.post(row, user)
          showSuccess(`Invoice ${row.SPInvNoF} posted`)
        } else if (action === 'unpost') {
          await service.unpost(row, user)
          showSuccess(`Invoice ${row.SPInvNoF} un-posted`)
        }
        refresh()
      } catch (err) {
        showError(getApiErrorMessage(err, `${action} failed`))
      } finally {
        setBusyId(null)
      }
    },
    [service, user, showSuccess, showError, refresh]
  )

  if (!config) {
    return <PageError message={`Unknown purchase type: ${pTranType}`} />
  }

  const title = `${config.shortLabel} — Lock / Post`

  return (
    <div className="page page--ajv">
      <header className="page__header page__header--row">
        <div>
          <h1>{title}</h1>
          <p className="page__subtitle">Administrative lock and post actions for {config.label}</p>
        </div>
        <Link to={routes.list}>
          <Button variant="ghost">← Invoice list</Button>
        </Link>
      </header>

      <div className="grid-toolbar">
        <div className="grid-toolbar__actions">
          <Button type="button" variant="ghost" onClick={refresh} disabled={loading}>
            Refresh
          </Button>
        </div>
      </div>

      <div className="ajv-legend">
        <span className="ajv-legend__item ajv-legend__item--draft">Unlocked + Unposted</span>
        <span className="ajv-legend__item ajv-legend__item--partial">Locked or Posted</span>
        <span className="ajv-legend__item ajv-legend__item--complete">Locked + Posted</span>
      </div>

      {loading && <PageLoader message={`Loading ${config.label.toLowerCase()}…`} />}
      {error && <PageError message={error} onRetry={refresh} />}
      {!loading && !error && invoices.length === 0 && (
        <EmptyState message={`No ${config.shortLabel} invoices found for this financial year.`} />
      )}

      {!loading && !error && invoices.length > 0 && (
        <div className="table-wrapper">
          <table className="data-table ajv-list-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Date</th>
                <th>Supplier</th>
                <th>Net</th>
                <th>Locked</th>
                <th>Posted</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {invoices.map((row) => (
                <tr
                  key={row.SPInvNo}
                  className={getPurchaseRowStatusClass(row)}
                >
                  <td>{formatText(row.SPInvNoF)}</td>
                  <td>{formatDate(row.SPInvDate)}</td>
                  <td>{formatText(row.GLCL4Name)}</td>
                  <td>{formatNumber(row.xAmtNet)}</td>
                  <td>
                    <span className={`badge ${row.IsLocked ? 'badge--success' : 'badge--muted'}`}>
                      {formatBoolean(row.IsLocked)}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${row.IsPosted ? 'badge--success' : 'badge--muted'}`}>
                      {formatBoolean(row.IsPosted)}
                    </span>
                  </td>
                  <td>
                    <div className="purchase-line-actions">
                      {!row.IsLocked ? (
                        <button
                          type="button"
                          disabled={busyId === row.SPInvNo}
                          onClick={() => runAction(row, 'lock')}
                        >
                          Lock
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busyId === row.SPInvNo || row.IsPosted}
                          onClick={() => runAction(row, 'unlock')}
                        >
                          Unlock
                        </button>
                      )}
                      {!row.IsPosted ? (
                        <button
                          type="button"
                          disabled={busyId === row.SPInvNo || !row.IsLocked}
                          onClick={() => runAction(row, 'post')}
                        >
                          Post
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busyId === row.SPInvNo}
                          onClick={() => runAction(row, 'unpost')}
                        >
                          UnPost
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
