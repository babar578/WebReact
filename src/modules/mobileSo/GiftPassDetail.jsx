import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import {
  getMobileSoByTranType,
  getMobileSoRoutes,
} from '../../constants/mobileSoRegistry'
import { useMobileSo } from '../../hooks/useMobileSo'
import { useGiftPass } from '../../hooks/useGiftPass'
import { giftPassService } from '../../services/giftPassService'
import Button from '../../components/common/Button'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import { formatDate, formatDateTime, formatNumber, formatText } from '../../utils/formatters'
import { getApiErrorMessage } from '../../utils/apiError'
import ReportPrintModal from '../reports/components/ReportPrintModal'
import GiftPassPrintView from './GiftPassPrintView'

export default function GiftPassDetail() {
  const { pTranType, soNo, gpNo } = useParams()
  const config = getMobileSoByTranType(pTranType)
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showError, showSuccess } = useToast()
  const routes = useMemo(
    () => (config ? getMobileSoRoutes(config.pTranType) : null),
    [config]
  )

  const { header, loading: soLoading, error: soError } = useMobileSo(config, soNo)
  const { giftPass, loading, error, refresh } = useGiftPass(gpNo)
  const [printOpen, setPrintOpen] = useState(false)

  const handleReprint = async () => {
    if (!giftPass) return
    try {
      await giftPassService.recordPrint(giftPass.GPNo, {
        isReprint: true,
        auditUser: user,
      })
      showSuccess('Reprint recorded')
      await refresh()
      setPrintOpen(true)
    } catch (err) {
      showError(getApiErrorMessage(err, 'Failed to reprint gift pass'))
    }
  }

  const handlePrint = async () => {
    if (!giftPass) return
    try {
      await giftPassService.recordPrint(giftPass.GPNo, {
        isReprint: Number(giftPass.PrnCntr) > 0,
        auditUser: user,
      })
      await refresh()
      setPrintOpen(true)
    } catch (err) {
      showError(getApiErrorMessage(err, 'Failed to print gift pass'))
    }
  }

  if (!config) {
    return <PageError message={`Unknown mobile sales order type: ${pTranType}`} />
  }

  if (loading || soLoading) return <PageLoader message="Loading gift pass…" />
  if (error || soError) return <PageError message={error || soError} onRetry={refresh} />
  if (!giftPass) return <EmptyState message="Gift pass not found." />

  return (
    <div className="page page--ajv">
      <header className="page__header page__header--row">
        <div>
          <h1>Gift Pass — {formatText(giftPass.GPNoF)}</h1>
          <p className="page__subtitle">
            Linked to SO {formatText(giftPass.SONoF)} · {formatDate(giftPass.GPDate)}
          </p>
        </div>
        <div className="page__header-actions">
          <Button
            type="button"
            variant="ghost"
            onClick={() => navigate(routes.detail(soNo || giftPass.SONo))}
          >
            Back to Order
          </Button>
          <Button type="button" onClick={handlePrint}>
            Print
          </Button>
          <Button type="button" variant="ghost" onClick={handleReprint}>
            Reprint
          </Button>
        </div>
      </header>

      <div className="form-card">
        <h2 className="form-card__title">Gift Pass Header</h2>
        <div
          className="purchase-summary"
          style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}
        >
          <div className="purchase-summary__row">
            <span>Gift Pass No</span>
            <strong>{formatText(giftPass.GPNoF)}</strong>
          </div>
          <div className="purchase-summary__row">
            <span>Sales Order</span>
            <strong>{formatText(giftPass.SONoF)}</strong>
          </div>
          <div className="purchase-summary__row">
            <span>Shop</span>
            <strong>{formatText(giftPass.MShopName)}</strong>
          </div>
          <div className="purchase-summary__row">
            <span>Distributor</span>
            <strong>{formatText(giftPass.PrmCodeDistName)}</strong>
          </div>
          <div className="purchase-summary__row">
            <span>Warehouse</span>
            <strong>{formatText(giftPass.StoreName)}</strong>
          </div>
          <div className="purchase-summary__row">
            <span>Issued By</span>
            <strong>{formatText(giftPass.UName)}</strong>
          </div>
          <div className="purchase-summary__row">
            <span>Print Count</span>
            <strong>{formatNumber(giftPass.PrnCntr)}</strong>
          </div>
          <div className="purchase-summary__row">
            <span>Status</span>
            <strong>{formatText(giftPass.Status)}</strong>
          </div>
          <div className="purchase-summary__row">
            <span>Remarks</span>
            <strong>{formatText(giftPass.Remarks)}</strong>
          </div>
        </div>
      </div>

      <div className="form-card">
        <h2 className="form-card__title">Gift Pass Items</h2>
        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Product</th>
                <th>Unit</th>
                <th>Qty</th>
                <th>FOC Qty</th>
                <th>Remarks</th>
              </tr>
            </thead>
            <tbody>
              {(giftPass.lines || []).length === 0 && (
                <tr>
                  <td colSpan={6}>
                    <EmptyState message="No gift pass lines." />
                  </td>
                </tr>
              )}
              {(giftPass.lines || []).map((line) => (
                <tr key={line._id || line.GPLNo}>
                  <td>{line.GPLNo}</td>
                  <td>{formatText(line.IMCL4Name)}</td>
                  <td>{formatText(line.UnitName)}</td>
                  <td>{formatNumber(line.Qty)}</td>
                  <td>{formatNumber(line.QtyFOC)}</td>
                  <td>{formatText(line.Remarks)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="form-card">
        <h2 className="form-card__title">Gift Pass History</h2>
        {(giftPass.history || []).length === 0 ? (
          <EmptyState message="No history recorded yet." />
        ) : (
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Action</th>
                  <th>When</th>
                  <th>By</th>
                  <th>Print Count</th>
                </tr>
              </thead>
              <tbody>
                {[...(giftPass.history || [])].reverse().map((h, idx) => (
                  <tr key={`${h.at}-${idx}`}>
                    <td>{formatText(h.action)}</td>
                    <td>{formatDateTime(h.at)}</td>
                    <td>{formatText(h.by)}</td>
                    <td>{formatNumber(h.prnCntr)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ReportPrintModal
        isOpen={printOpen}
        title={`Gift Pass — ${giftPass.GPNoF}`}
        printElementId="gift-pass-print"
        printDisabled={!giftPass}
        onPrintError={showError}
        onClose={() => setPrintOpen(false)}
      >
        <GiftPassPrintView giftPass={giftPass} salesOrder={header} />
      </ReportPrintModal>
    </div>
  )
}
