import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { usePurchaseLookups } from '../../hooks/usePurchaseLookups'
import { useSessionFy } from '../../hooks/useSessionFy'
import { getSpModule } from '../../constants/spModule'
import {
  emptyPurchaseHeader,
  emptyPurchaseLine,
  normalizePurchaseHeader,
} from '../../models/PurchaseModel'
import { recalcPurchaseDocument } from '../../utils/purchaseCalculations'
import Button from '../../components/common/Button'
import ConfirmModal from '../../components/common/ConfirmModal'
import { PageLoader, PageError } from '../../components/common/PageState'
import PurchaseFormFields, {
  validatePurchaseHeader,
  validatePurchaseLines,
} from './PurchaseFormFields'
import PurchaseLineGrid from './PurchaseLineGrid'
import PurchaseSummary from './PurchaseSummary'
import PurchaseRemarks from './PurchaseRemarks'
import { getApiErrorMessage } from '../../utils/apiError'
import { useSpPrint } from '../../hooks/useSpPrint'
import ReportPrintModal from '../reports/components/ReportPrintModal'
import SpInvoicePrintView from '../reports/components/SpInvoicePrintView'

/**
 * Purchase or sale invoice form.
 * @param {{ mode?: 'create' | 'edit', moduleKind?: 'purchase' | 'sale', isPos?: boolean }} props
 */
export default function PurchaseForm({ mode = 'create', moduleKind = 'purchase', isPos = false }) {
  const spModule = useMemo(() => getSpModule(moduleKind), [moduleKind])
  const { pTranType, spInvNo, pMastSpNo } = useParams()
  const config = spModule.getByTranType(pTranType)
  const labels = spModule.labels
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { user, financialYear } = useAuth()
  const { showSuccess, showError } = useToast()
  const { fyCode } = useSessionFy()
  const shopCode = Number(user?.shopCode ?? user?.ShopCode ?? user?.UShopCode) || 0

  const routes = useMemo(
    () => (config ? spModule.getRoutes(config.pTranType) : null),
    [config, spModule]
  )
  const service = useMemo(() => (config ? spModule.getService(config) : null), [config, spModule])

  const {
    printOpen,
    printLoading,
    printDoc,
    closePrint,
    openPrintFromData,
  } = useSpPrint(config, service)

  const companyName =
    user?.compName || user?.CompName || user?.companyName || ''

  const { header, lines: loadedLines, loading, error } = spModule.useDocument(
    config,
    isEdit ? spInvNo : null,
    fyCode,
    shopCode
  )

  const [formData, setFormData] = useState(() =>
    config ? emptyPurchaseHeader(config, { fyCode, financialYear, shopCode, isPos }) : {}
  )
  const [lines, setLines] = useState([])
  const [summary, setSummary] = useState({})
  const [errors, setErrors] = useState({})
  const [lineErrors, setLineErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
  const [activeTab, setActiveTab] = useState('detail')
  const [lockedOnEntry, setLockedOnEntry] = useState(false)
  const [showLockedModal, setShowLockedModal] = useState(false)
  const [showSourcePicker, setShowSourcePicker] = useState(false)
  const [sourceCandidates, setSourceCandidates] = useState([])
  const [gridSearch, setGridSearch] = useState('')
  const [docSearch, setDocSearch] = useState('')
  const sourceLoadedRef = useRef(false)
  const formDataRef = useRef(formData)
  const editLoadSignatureRef = useRef('')

  const lookups = usePurchaseLookups()

  useEffect(() => {
    formDataRef.current = formData
  }, [formData])

  const readOnly = lockedOnEntry || formData.IsPosted
  const isReturn = Boolean(config?.isReturn)

  const recalc = useCallback(
    (nextHeader, nextLines) => {
      const result = recalcPurchaseDocument(nextLines, nextHeader, { isReturn })
      setSummary(result.summary)
      return result.lines
    },
    [isReturn]
  )

  useEffect(() => {
    if (!config || isEdit) return
    setFormData(emptyPurchaseHeader(config, { fyCode, financialYear, shopCode, isPos }))
    setLines([emptyPurchaseLine({ SPInvLNo: 1 })])
    setSummary({})
    setDirty(false)
    sourceLoadedRef.current = false
  }, [config?.pTranType, isEdit])

  useEffect(() => {
    if (!config || isEdit || !fyCode) return
    setFormData((prev) => (Number(prev.FYCode) === fyCode ? prev : { ...prev, FYCode: fyCode }))
  }, [config, isEdit, fyCode])

  useEffect(() => {
    editLoadSignatureRef.current = ''
  }, [spInvNo])

  /** Fill display names and exchange rate from master lookups after load */
  useEffect(() => {
    if (isEdit || lookups.loading) return
    setFormData((prev) => {
      const next = { ...prev }
      let changed = false

      if (Number(prev.CurCode) > 0) {
        const cur = lookups.currencies.find((c) => c.code === Number(prev.CurCode))
        if (cur) {
          if (!prev.CurName && cur.name) {
            next.CurName = cur.name
            changed = true
          }
          if (cur.exRate != null && Number(prev.ExRate) !== Number(cur.exRate)) {
            next.ExRate = cur.exRate
            changed = true
          }
        }
      }

      if (Number(prev.ShopCode) > 0 && !prev.ShopName) {
        const shop = lookups.shops.find((s) => s.code === Number(prev.ShopCode))
        if (shop?.name) {
          next.ShopName = shop.name
          changed = true
        }
      } else if (!isEdit && !Number(prev.ShopCode) && shopCode > 0) {
        const shop = lookups.shops.find((s) => s.code === shopCode)
        if (shop) {
          next.ShopCode = shop.code
          next.ShopName = shop.name
          changed = true
        }
      }

      if (Number(prev.StoreCode) > 0 && !prev.StoreName) {
        const store = lookups.stores.find((s) => s.code === Number(prev.StoreCode))
        if (store?.name) {
          next.StoreName = store.name
          changed = true
        }
      } else if (!isEdit && !Number(prev.StoreCode) && lookups.stores.length === 1) {
        const store = lookups.stores[0]
        next.StoreCode = store.code
        next.StoreName = store.name
        changed = true
      }

      return changed ? next : prev
    })
  }, [
    isEdit,
    shopCode,
    lookups.loading,
    lookups.currencies,
    lookups.shops,
    lookups.stores,
  ])

  useEffect(() => {
    if (!isEdit || loading || !header) return

    const signature = [
      header.SPInvNo,
      loadedLines.length,
      loadedLines.map((l) => `${l.SPInvLNo}:${l.IMCL4Code}`).join('|'),
    ].join('#')

    if (editLoadSignatureRef.current === signature) return
    editLoadSignatureRef.current = signature

    setFormData(normalizePurchaseHeader(header, config))
    const initialLines = loadedLines.length
      ? loadedLines
      : [emptyPurchaseLine({ SPInvLNo: 1 })]
    setLines(recalc(header, initialLines))
    setLockedOnEntry(Boolean(header.IsLocked))
    if (header.IsLocked) setShowLockedModal(true)
  }, [isEdit, loading, header, loadedLines, config, recalc])

  /** Return from source invoice — /add/:pMastSpNo */
  useEffect(() => {
    if (!config?.isReturn || isEdit || !pMastSpNo || sourceLoadedRef.current || !service) return

    const loadSource = async () => {
      try {
        const sourceTranType = spModule.getSourceTranType(config.isCash)
        const sourceConfig = spModule.getByTranType(sourceTranType)
        const sourceService = spModule.getService(sourceConfig)
        const loadFn = sourceService.loadSourceInvoice || sourceService.loadSourcePurchase
        const data = await loadFn.call(
          sourceService,
          pMastSpNo,
          fyCode,
          shopCode,
          sourceConfig
        )
        const recalculated = recalc(data.header, data.lines)
        setFormData(data.header)
        setLines(recalculated)
        setDirty(true)
        sourceLoadedRef.current = true
      } catch (err) {
        showError(getApiErrorMessage(err, labels.loadSourceError))
      }
    }
    loadSource()
  }, [config, isEdit, pMastSpNo, service, fyCode, shopCode, recalc, showError, spModule, labels.loadSourceError])

  const handleHeaderChange = (next) => {
    setFormData(next)
    setLines((prev) => recalc(next, prev))
    setDirty(true)
  }

  const handleLinesChange = useCallback(
    (nextLinesOrUpdater) => {
      setLines((prevLines) => {
        const nextLines =
          typeof nextLinesOrUpdater === 'function'
            ? nextLinesOrUpdater(prevLines)
            : nextLinesOrUpdater
        const result = recalcPurchaseDocument(nextLines, formDataRef.current, { isReturn })
        setSummary(result.summary)
        return result.lines
      })
      setDirty(true)
    },
    [isReturn]
  )

  const handleFreightChange = (freightM) => {
    const next = { ...formData, FreightM: freightM }
    setFormData(next)
    setLines((prev) => recalc(next, prev))
    setDirty(true)
  }

  const handleRemarksChange = (remarks) => {
    handleHeaderChange({ ...formData, Remarks: remarks })
  }

  const handleBack = () => {
    if (dirty) {
      setShowLeaveConfirm(true)
      return
    }
    navigate(routes.list)
  }

  const validateAll = () => {
    const headerErrors = validatePurchaseHeader(formData, financialYear, { isReturn, labels })
    const lineErrs = validatePurchaseLines(lines, { isReturn })
    setErrors(headerErrors)
    setLineErrors(lineErrs)
    return Object.keys(headerErrors).length === 0 && Object.keys(lineErrs).length === 0
  }

  const handleSave = async () => {
    if (!fyCode) {
      showError('Financial year is required')
      return
    }
    if (!validateAll()) {
      showError('Please fix validation errors before saving')
      return
    }

    setSubmitting(true)
    try {
      const payload = { ...formData, xAmtNet: summary.xAmtNet, FYCode: fyCode }
      if (isEdit) {
        await service.update(payload, lines, user, fyCode)
        showSuccess(labels.updated)
      } else {
        await service.create(payload, lines, user, fyCode)
        showSuccess(labels.saved)
      }
      setDirty(false)
      navigate(routes.list)
    } catch (err) {
      showError(getApiErrorMessage(err, 'Save failed'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleLockToggle = async () => {
    try {
      await service.setLocked(formData, !formData.IsLocked, user)
      setFormData((h) => ({ ...h, IsLocked: !h.IsLocked }))
      showSuccess(formData.IsLocked ? 'Invoice unlocked' : 'Invoice locked')
    } catch (err) {
      showError(getApiErrorMessage(err, 'Lock operation failed'))
    }
  }

  const handlePost = async () => {
    try {
      await service.post(formData, user)
      setFormData((h) => ({ ...h, IsPosted: true }))
      showSuccess('Invoice posted')
    } catch (err) {
      showError(getApiErrorMessage(err, 'Post failed'))
    }
  }

  const handleUnpost = async () => {
    try {
      await service.unpost(formData, user)
      setFormData((h) => ({ ...h, IsPosted: false }))
      showSuccess('Invoice un-posted')
    } catch (err) {
      showError(getApiErrorMessage(err, 'UnPost failed'))
    }
  }

  const openSourcePicker = async () => {
    try {
      const sourceTranType = spModule.getSourceTranType(config.isCash)
      const sourceConfig = spModule.getByTranType(sourceTranType)
      const sourceService = spModule.getService(sourceConfig)
      const headers = await sourceService.getHeaders(fyCode, shopCode)
      const eligible = headers.filter((h) => h.IsPosted && h.IsLocked)
      setSourceCandidates(eligible)
      setShowSourcePicker(true)
    } catch (err) {
      showError(getApiErrorMessage(err, labels.loadSourceInvoicesError))
    }
  }

  const pickSource = (row) => {
    setShowSourcePicker(false)
    navigate(routes.addFromSource(row.SPInvNo))
  }

  const handlePrint = useCallback(() => {
    openPrintFromData(formData, lines)
  }, [formData, lines, openPrintFromData])

  const formTitle = useMemo(() => {
    if (!config) return ''
    const modeLabel = isEdit ? 'Edit' : isPos ? 'Point of Sale' : 'Add'
    return `${config.ttCode} - ${config.label} - ${modeLabel}`
  }, [config, isEdit, isPos])

  if (!config) {
    return <PageError message={`Unknown ${labels.unknownType} type: ${pTranType}`} />
  }

  if ((isEdit && loading) || lookups.loading) {
    return <PageLoader message={`Loading ${config.label}…`} />
  }

  if (isEdit && error) {
    return <PageError message={error} />
  }

  return (
    <div className="page page--ajv page--purchase">
      <div className="page__header">
        <h1>{formTitle}</h1>
      </div>

      <div className="purchase-form-toolbar">
        {isReturn && !isEdit && !pMastSpNo && (
          <Button className="purchase-btn-outline" onClick={openSourcePicker}>
            Pick source
          </Button>
        )}
        {isEdit && (
          <>
            <Button className="purchase-btn-outline" onClick={handlePrint} disabled={!lines.length}>
              Print
            </Button>
            <Button className="purchase-btn-outline" onClick={handleLockToggle}>
              {formData.IsLocked ? 'Unlock' : 'Lock'}
            </Button>
            <Button className="purchase-btn-outline" onClick={handlePost} disabled={formData.IsPosted}>
              Post
            </Button>
            <Button className="purchase-btn-outline" onClick={handleUnpost} disabled={!formData.IsPosted}>
              UnPost
            </Button>
          </>
        )}
        {!readOnly && (
          <Button className="purchase-btn-create" onClick={handleSave} loading={submitting}>
            Save
          </Button>
        )}
        <div className="purchase-search-inline">
          <input
            type="search"
            placeholder="Search by number"
            value={docSearch}
            onChange={(e) => setDocSearch(e.target.value)}
          />
          <button type="button" aria-label="Search">
            🔍
          </button>
        </div>
        <Button className="purchase-btn-outline" type="button" title="Documents">
          📁
        </Button>
        <Button className="purchase-btn-outline" onClick={handleBack}>
          ← Back
        </Button>
      </div>

      <div className="form-card">
        <PurchaseFormFields
          formData={formData}
          errors={errors}
          onChange={handleHeaderChange}
          lookups={lookups}
          readOnly={readOnly || (isReturn && Boolean(pMastSpNo))}
          isReturn={isReturn}
          labels={labels}
        />

        <div className="purchase-tabs">
          <button
            type="button"
            className={`purchase-tabs__tab${activeTab === 'detail' ? ' purchase-tabs__tab--active' : ''}`}
            onClick={() => setActiveTab('detail')}
          >
            {labels.itemsTab}
          </button>
          <button
            type="button"
            className={`purchase-tabs__tab${activeTab === 'remarks' ? ' purchase-tabs__tab--active' : ''}`}
            onClick={() => setActiveTab('remarks')}
          >
            Remarks Detail
          </button>
        </div>

        {activeTab === 'detail' ? (
          <div className="purchase-body">
            <PurchaseLineGrid
              lines={lines}
              onChange={handleLinesChange}
              lookups={lookups}
              lineErrors={lineErrors}
              readOnly={readOnly}
              isReturn={isReturn}
              allowAddDelete={!isReturn}
              gridSearch={gridSearch}
              onGridSearchChange={setGridSearch}
            />
            <PurchaseSummary
              summary={summary}
              header={formData}
              readOnly={readOnly}
              onFreightChange={handleFreightChange}
            />
          </div>
        ) : (
          <PurchaseRemarks
            value={formData.Remarks}
            onChange={handleRemarksChange}
            readOnly={readOnly}
          />
        )}
      </div>

      <ConfirmModal
        isOpen={showLeaveConfirm}
        title="Unsaved changes"
        message="You have unsaved changes. Leave without saving?"
        confirmLabel="Leave"
        cancelLabel="Stay"
        onConfirm={() => {
          setShowLeaveConfirm(false)
          navigate(routes.list)
        }}
        onCancel={() => setShowLeaveConfirm(false)}
      />

      <ConfirmModal
        isOpen={showLockedModal}
        title="Locked invoice"
        message="This invoice is locked. The form is read-only."
        confirmLabel="OK"
        alertOnly
        onConfirm={() => setShowLockedModal(false)}
        onCancel={() => setShowLockedModal(false)}
      />

      <ConfirmModal
        isOpen={showSourcePicker}
        title={labels.sourcePickerTitle}
        message={
          sourceCandidates.length === 0
            ? labels.sourcePickerEmpty
            : labels.sourcePickerHint
        }
        confirmLabel="Close"
        alertOnly={sourceCandidates.length === 0}
        onConfirm={() => setShowSourcePicker(false)}
        onCancel={() => setShowSourcePicker(false)}
      />

      {showSourcePicker && sourceCandidates.length > 0 && (
        <div className="table-wrapper" style={{ marginTop: '1rem' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>Invoice #</th>
                <th>Date</th>
                <th>{labels.party}</th>
                <th>Net</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {sourceCandidates.map((row) => (
                <tr key={row.SPInvNo}>
                  <td>{row.SPInvNoF}</td>
                  <td>{row.SPInvDate}</td>
                  <td>{row.GLCL4Name}</td>
                  <td>{row.xAmtNet}</td>
                  <td>
                    <Button onClick={() => pickSource(row)}>Select</Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!isPos && (
        <ReportPrintModal
          isOpen={printOpen}
          title={`${config?.shortLabel || 'Invoice'} — ${printDoc.header?.SPInvNoF || formData.SPInvNoF || ''}`}
          printElementId="sp-invoice-print"
          printDisabled={printLoading || !printDoc.header}
          onPrintError={showError}
          onClose={closePrint}
        >
          {printLoading && <PageLoader message="Loading invoice..." />}
          {!printLoading && printDoc.header && (
            <SpInvoicePrintView
              header={printDoc.header}
              lines={printDoc.lines}
              config={config}
              partyLabel={labels.party}
              companyName={companyName}
            />
          )}
        </ReportPrintModal>
      )}
    </div>
  )
}
