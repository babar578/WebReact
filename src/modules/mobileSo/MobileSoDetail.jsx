import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import {
  getMobileSoByTranType,
  getMobileSoRoutes,
} from '../../constants/mobileSoRegistry'
import { useMobileSo } from '../../hooks/useMobileSo'
import { useGiftPassesBySO } from '../../hooks/useGiftPass'
import { giftPassService } from '../../services/giftPassService'
import {
  formatParameterDisplay,
  getMobileTrackingInfo,
  mapMobileSoToErpFlow,
} from '../../models/MobileSoModel'
import { buildGiftPassFromSalesOrder } from '../../models/GiftPassModel'
import Button from '../../components/common/Button'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import { formatBoolean, formatDate, formatDateTime, formatNumber, formatText } from '../../utils/formatters'
import { getApiErrorMessage } from '../../utils/apiError'
import ReportPrintModal from '../reports/components/ReportPrintModal'
import MobileSoPrintView from './MobileSoPrintView'
import GiftPassPrintView from './GiftPassPrintView'

function MetaItem({ label, value }) {
  return (
    <div className="purchase-summary__row">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

export default function MobileSoDetail() {
  const { pTranType, soNo } = useParams()
  const config = getMobileSoByTranType(pTranType)
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showError, showSuccess } = useToast()
  const routes = useMemo(
    () => (config ? getMobileSoRoutes(config.pTranType) : null),
    [config]
  )

  const { header, lines, loading, error, refresh } = useMobileSo(config, soNo)
  const {
    passes,
    loading: gpLoading,
    error: gpError,
    refresh: refreshPasses,
  } = useGiftPassesBySO(soNo)

  const [activeTab, setActiveTab] = useState('items')
  const [printOpen, setPrintOpen] = useState(false)
  const [printVariant, setPrintVariant] = useState('order')
  const [printPass, setPrintPass] = useState(null)
  const [creatingGp, setCreatingGp] = useState(false)

  const tracking = useMemo(() => getMobileTrackingInfo(header), [header])
  const erpFlow = useMemo(() => mapMobileSoToErpFlow(header, lines), [header, lines])

  const openPrint = (variant = 'order', pass = null) => {
    setPrintVariant(variant)
    setPrintPass(pass)
    setPrintOpen(true)
  }

  const handleCreateGiftPass = async () => {
    if (!header) return
    setCreatingGp(true)
    try {
      const draft = buildGiftPassFromSalesOrder(header, lines)
      const saved = await giftPassService.create({
        header,
        lines,
        giftPass: draft,
        auditUser: user,
      })
      showSuccess(`Gift Pass ${saved.GPNoF} created`)
      await refreshPasses()
      navigate(routes.giftPassView(header.SONo, saved.GPNo))
    } catch (err) {
      showError(getApiErrorMessage(err, 'Failed to create gift pass'))
    } finally {
      setCreatingGp(false)
    }
  }

  const handleReprintGiftPass = async (pass) => {
    try {
      const updated = await giftPassService.recordPrint(pass.GPNo, {
        isReprint: true,
        auditUser: user,
      })
      openPrint('gift', updated)
      await refreshPasses()
    } catch (err) {
      showError(getApiErrorMessage(err, 'Failed to reprint gift pass'))
    }
  }

  if (!config) {
    return <PageError message={`Unknown mobile sales order type: ${pTranType}`} />
  }

  if (loading) return <PageLoader message="Loading sales order…" />
  if (error) return <PageError message={error} onRetry={refresh} />
  if (!header) return <EmptyState message="Sales order not found." />

  return (
    <div className="page page--ajv">
      <header className="page__header page__header--row">
        <div>
          <h1>
            {config.ttCode} — {formatText(header.SONoF)}
          </h1>
          <p className="page__subtitle">
            {formatDate(header.SODate)} · {formatText(header.MShopName)}
          </p>
        </div>
        <div className="page__header-actions">
          <Button type="button" variant="ghost" onClick={() => navigate(routes.list)}>
            Back
          </Button>
          <Button type="button" variant="ghost" onClick={refresh}>
            Refresh
          </Button>
          <Button type="button" onClick={() => openPrint('order')}>
            Print
          </Button>
          <Button type="button" variant="ghost" onClick={() => openPrint('info')}>
            Information Copy
          </Button>
        </div>
      </header>

      <div className="form-card">
        <h2 className="form-card__title">Header Information</h2>
        <div className="purchase-summary" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
          <MetaItem label="Sales Order No" value={formatText(header.SONoF)} />
          <MetaItem label="Date" value={formatDate(header.SODate)} />
          <MetaItem label="Shop" value={formatText(header.MShopName)} />
          <MetaItem
            label="Currency"
            value={`${formatText(header.CurName || header.CurAbbr)} @ ${formatNumber(header.ExRate)}`}
          />
          <MetaItem
            label="Distributor"
            value={formatText(formatParameterDisplay(header.PrmCodeDistName, header.PrmCodeDist))}
          />
          <MetaItem label="Warehouse" value={formatText(header.StoreName)} />
          <MetaItem
            label="Division"
            value={formatText(formatParameterDisplay(header.PrmCodeDivsName, header.PrmCodeDivs))}
          />
          <MetaItem label="Salesman" value={formatText(header.UName)} />
          <MetaItem
            label="Area"
            value={formatText(formatParameterDisplay(header.PrmCodeAreaName, header.PrmCodeArea))}
          />
          <MetaItem
            label="Zone"
            value={formatText(formatParameterDisplay(header.PrmCodeZoneName, header.PrmCodeZone))}
          />
          <MetaItem
            label="Territory"
            value={formatText(formatParameterDisplay(header.PrmCodeTerrName, header.PrmCodeTerr))}
          />
          <MetaItem
            label="Channel"
            value={formatText(formatParameterDisplay(header.PrmCodeChnlName, header.PrmCodeChnl))}
          />
          <MetaItem
            label="Sub Channel / Scheme"
            value={formatText(formatParameterDisplay(header.PrmCodeSchnName, header.PrmCodeSchn))}
          />
          <MetaItem label="Remarks" value={formatText(header.Remarks)} />
          <MetaItem label="Lock Status" value={formatBoolean(header.IsLocked)} />
        </div>
      </div>

      <div className="purchase-tabs" style={{ marginTop: '1rem' }}>
        <button
          type="button"
          className={`purchase-tabs__tab${activeTab === 'items' ? ' purchase-tabs__tab--active' : ''}`}
          onClick={() => setActiveTab('items')}
        >
          Item Information
        </button>
        <button
          type="button"
          className={`purchase-tabs__tab${activeTab === 'gift' ? ' purchase-tabs__tab--active' : ''}`}
          onClick={() => setActiveTab('gift')}
        >
          Gift Passes ({passes.length})
        </button>
        <button
          type="button"
          className={`purchase-tabs__tab${activeTab === 'mobile' ? ' purchase-tabs__tab--active' : ''}`}
          onClick={() => setActiveTab('mobile')}
        >
          Mobile Tracking
        </button>
        <button
          type="button"
          className={`purchase-tabs__tab${activeTab === 'erp' ? ' purchase-tabs__tab--active' : ''}`}
          onClick={() => setActiveTab('erp')}
        >
          ERP Mapping
        </button>
      </div>

      {activeTab === 'items' && (
        <div className="form-card">
          <div className="table-wrapper">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Product</th>
                  <th>Unit</th>
                  <th>Qty</th>
                  <th>FOC Qty</th>
                  <th>Cleared Qty</th>
                  <th>Rate</th>
                  <th>Gross Amount</th>
                  <th>Discount</th>
                  <th>Base Rate</th>
                  <th>Base Amount</th>
                </tr>
              </thead>
              <tbody>
                {lines.length === 0 && (
                  <tr>
                    <td colSpan={11}>
                      <EmptyState message="No line items on this order." />
                    </td>
                  </tr>
                )}
                {lines.map((line) => (
                  <tr key={line._id || line.SOLNo}>
                    <td>{line.SOLNo}</td>
                    <td>{formatText(line.IMCL4Name || line.IMCL4Desc)}</td>
                    <td>{formatText(line.UnitName)}</td>
                    <td>{formatNumber(line.Qty)}</td>
                    <td>{formatNumber(line.QtyFOC)}</td>
                    <td>{formatNumber(line.QtyCleared)}</td>
                    <td>{formatNumber(line.Rate)}</td>
                    <td>{formatNumber(line.xAmtGross)}</td>
                    <td>{formatNumber(line.DiscAmt)}</td>
                    <td>{formatNumber(line.xRateBase)}</td>
                    <td>{formatNumber(line.xAmtGrossBase)}</td>
                  </tr>
                ))}
              </tbody>
              {lines.length > 0 && (
                <tfoot>
                  <tr>
                    <td colSpan={3}>
                      <strong>Totals</strong>
                    </td>
                    <td>
                      <strong>{formatNumber(header.QtyTotal)}</strong>
                    </td>
                    <td colSpan={3} />
                    <td>
                      <strong>{formatNumber(header.xAmtGrossTotal)}</strong>
                    </td>
                    <td colSpan={3} />
                  </tr>
                </tfoot>
              )}
            </table>
          </div>
        </div>
      )}

      {activeTab === 'gift' && (
        <div className="form-card">
          <div className="page__header page__header--row" style={{ marginBottom: '0.75rem' }}>
            <h2 className="form-card__title" style={{ margin: 0 }}>
              Gift Pass List
            </h2>
            <Button type="button" onClick={handleCreateGiftPass} disabled={creatingGp}>
              {creatingGp ? 'Creating…' : '+ Create Gift Pass'}
            </Button>
          </div>

          {gpLoading && <PageLoader message="Loading gift passes…" />}
          {gpError && <PageError message={gpError} onRetry={refreshPasses} />}
          {!gpLoading && !gpError && passes.length === 0 && (
            <EmptyState message="No gift passes linked to this sales order yet." />
          )}

          {!gpLoading && passes.length > 0 && (
            <div className="table-wrapper">
              <table className="data-table ajv-list-table">
                <thead>
                  <tr>
                    <th>Gift Pass No</th>
                    <th>Date</th>
                    <th>Shop</th>
                    <th>Lines</th>
                    <th>Print Count</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {passes.map((pass) => (
                    <tr key={pass.GPNo}>
                      <td>{formatText(pass.GPNoF)}</td>
                      <td>{formatDate(pass.GPDate)}</td>
                      <td>{formatText(pass.MShopName)}</td>
                      <td>{pass.lines?.length || 0}</td>
                      <td>{formatNumber(pass.PrnCntr)}</td>
                      <td>
                        <span className="badge badge--muted">{formatText(pass.Status)}</span>
                      </td>
                      <td>
                        <Button
                          type="button"
                          variant="ghost"
                          className="btn--sm"
                          onClick={() => navigate(routes.giftPassView(header.SONo, pass.GPNo))}
                        >
                          View
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          className="btn--sm"
                          onClick={() => openPrint('gift', pass)}
                        >
                          Print
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          className="btn--sm"
                          onClick={() => handleReprintGiftPass(pass)}
                        >
                          Reprint
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'mobile' && tracking && (
        <div className="form-card">
          <h2 className="form-card__title">Mobile Tracking (Audit)</h2>
          <div className="purchase-summary" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
            <MetaItem label="Machine ID" value={formatText(tracking.MachID)} />
            <MetaItem label="User Name" value={formatText(tracking.UName)} />
            <MetaItem label="Latitude" value={formatNumber(tracking.Latitude)} />
            <MetaItem label="Longitude" value={formatNumber(tracking.Longitude)} />
            <MetaItem label="Entry Time" value={formatDateTime(tracking.ETime)} />
            <MetaItem label="UID" value={formatText(tracking.UID)} />
            <MetaItem label="Lock Status" value={formatBoolean(tracking.IsLocked)} />
            <MetaItem label="Print Counter" value={formatNumber(tracking.PrnCntr)} />
          </div>
        </div>
      )}

      {activeTab === 'erp' && erpFlow && (
        <div className="form-card">
          <h2 className="form-card__title">ERP Integration Mapping</h2>
          <p className="page__subtitle">
            Stable mapping for Distributor, Warehouse, Gift Pass, Inventory, and future Invoice
            generation — without duplicating document logic.
          </p>
          <div className="purchase-summary" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))' }}>
            <MetaItem label="Source" value={erpFlow.source} />
            <MetaItem label="Document Type" value={erpFlow.documentType} />
            <MetaItem
              label="Distributor"
              value={formatText(formatParameterDisplay(erpFlow.distributor.name, erpFlow.distributor.code))}
            />
            <MetaItem label="Warehouse" value={formatText(erpFlow.warehouse.name)} />
            <MetaItem
              label="Division"
              value={formatText(formatParameterDisplay(erpFlow.division?.name, erpFlow.division?.code))}
            />
            <MetaItem label="Shop" value={formatText(erpFlow.shop.name)} />
            <MetaItem label="Invoice Ready" value={formatBoolean(erpFlow.invoiceReady)} />
            <MetaItem label="Gift Pass Eligible" value={formatBoolean(erpFlow.giftPassEligible)} />
            <MetaItem
              label="Inventory Reserve"
              value={formatBoolean(erpFlow.inventoryReserveEligible)}
            />
            <MetaItem label="Gross Amount" value={formatNumber(erpFlow.totals.grossAmount)} />
            <MetaItem label="Quantity" value={formatNumber(erpFlow.totals.qty)} />
          </div>
        </div>
      )}

      <ReportPrintModal
        isOpen={printOpen}
        title={
          printVariant === 'gift'
            ? `Gift Pass — ${printPass?.GPNoF || ''}`
            : printVariant === 'info'
              ? `Information Copy — ${header.SONoF}`
              : `Sales Order — ${header.SONoF}`
        }
        printElementId={
          printVariant === 'gift'
            ? 'gift-pass-print'
            : printVariant === 'info'
              ? 'mobile-so-info-print'
              : 'mobile-so-print'
        }
        printDisabled={!header}
        onPrintError={showError}
        onClose={() => setPrintOpen(false)}
      >
        {printVariant === 'gift' && printPass ? (
          <GiftPassPrintView giftPass={printPass} salesOrder={header} />
        ) : (
          <MobileSoPrintView
            header={header}
            lines={lines}
            config={config}
            variant={printVariant === 'info' ? 'info' : 'order'}
          />
        )}
      </ReportPrintModal>
    </div>
  )
}
