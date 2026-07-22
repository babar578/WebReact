import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useToast } from '../../context/ToastContext'
import { useAuth } from '../../context/AuthContext'
import { useSessionFy } from '../../hooks/useSessionFy'
import {
  getInventoryStoreByTranType,
  getInventoryStoreRoutes,
} from '../../constants/inventoryStoreRegistry'
import { getInventoryDocsService } from '../../services/inventoryDocsService'
import { useInvDoc } from '../../hooks/useInvDocs'
import { useInventoryLookups } from '../../hooks/useInventoryLookups'
import {
  emptyInvDocHeader,
  emptyInvDocLine,
  validateInvDocHeader,
  validateInvDocLines,
} from '../../models/InvDocModel'
import { recalcInvDocument } from '../../utils/invDocCalculations'
import { getApiErrorMessage } from '../../utils/apiError'
import Button from '../../components/common/Button'
import ConfirmModal from '../../components/common/ConfirmModal'
import { PageLoader, PageError } from '../../components/common/PageState'
import PurchaseRemarks from '../purchase/PurchaseRemarks'
import InventoryFormFields from './InventoryFormFields'
import InventoryLineGrid from './InventoryLineGrid'
import InventorySummary from './InventorySummary'
import InventoryPrintView from './InventoryPrintView'
import ReportPrintModal from '../reports/components/ReportPrintModal'

/**
 * Shared inventory document form — layout aligned with Purchase/Sale.
 * @param {{ mode?: 'create' | 'edit' }} props
 */
export default function InventoryForm({ mode = 'create' }) {
  const { pTranType, invDocNo, pMastInvDocNo } = useParams()
  const config = getInventoryStoreByTranType(pTranType)
  const isEdit = mode === 'edit'
  const navigate = useNavigate()
  const { showError, showSuccess } = useToast()
  const { user } = useAuth()
  const { fyCode, financialYear } = useSessionFy()
  const routes = useMemo(
    () => (config ? getInventoryStoreRoutes(config.pTranType) : null),
    [config]
  )
  const service = useMemo(() => (config ? getInventoryDocsService(config) : null), [config])
  const lookups = useInventoryLookups()

  const {
    header: loadedHeader,
    lines: loadedLines,
    loading: docLoading,
    error: docError,
  } = useInvDoc(config, isEdit ? invDocNo : null, fyCode)

  const [formData, setFormData] = useState(() =>
    emptyInvDocHeader(config || { ttCode: 'OBN', defaultInvDocNoF: 'OBN-0000-000000', label: '' }, {
      fyCode,
      financialYear,
    })
  )
  const [lines, setLines] = useState([emptyInvDocLine()])
  const [summary, setSummary] = useState({})
  const [errors, setErrors] = useState({})
  const [lineErrors, setLineErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)
  const [activeTab, setActiveTab] = useState('detail')
  const [dirty, setDirty] = useState(false)
  const [showLeaveConfirm, setShowLeaveConfirm] = useState(false)
  const [showAddAnother, setShowAddAnother] = useState(false)
  const [storeClearConfirm, setStoreClearConfirm] = useState(null)
  const [gridSearch, setGridSearch] = useState('')
  const [docSearch, setDocSearch] = useState('')
  const [printOpen, setPrintOpen] = useState(false)
  const sourceLoadedRef = useRef(false)
  const itemsLoadedRef = useRef(false)
  const formDataRef = useRef(formData)
  formDataRef.current = formData

  const readOnly = Boolean(formData.IsPosted) || (isEdit && formData.IsLocked)
  const storesReadOnly = config?.ttCode === 'GRT' && Boolean(pMastInvDocNo || formData.InvDocNoRef)

  const recalc = useCallback((nextLines, nextHeader) => {
    const result = recalcInvDocument(nextLines, nextHeader)
    setLines(result.lines)
    setSummary(result.summary)
    return result
  }, [])

  useEffect(() => {
    if (isEdit || !config) return
    if (config.requiresSourceDoc && pMastInvDocNo) return
    setFormData(emptyInvDocHeader(config, { fyCode, financialYear }))
    setLines([emptyInvDocLine()])
    setSummary({})
  }, [config, isEdit, fyCode, financialYear, pMastInvDocNo])

  useEffect(() => {
    if (!isEdit || !loadedHeader) return
    setFormData(loadedHeader)
    const result = recalcInvDocument(
      loadedLines?.length ? loadedLines : [emptyInvDocLine()],
      loadedHeader
    )
    setLines(result.lines)
    setSummary(result.summary)
  }, [isEdit, loadedHeader, loadedLines])

  useEffect(() => {
    if (!config?.requiresSourceDoc || isEdit || !pMastInvDocNo || sourceLoadedRef.current || !service) {
      return
    }
    const loadSource = async () => {
      try {
        const { header, lines: srcLines } = await service.loadSourceSts(
          pMastInvDocNo,
          fyCode,
          financialYear
        )
        sourceLoadedRef.current = true
        setFormData(header)
        recalc(srcLines.length ? srcLines : [emptyInvDocLine()], header)
        setDirty(false)
      } catch (err) {
        showError(getApiErrorMessage(err, 'Failed to load source store transfer'))
        navigate(routes.list)
      }
    }
    loadSource()
  }, [config, isEdit, pMastInvDocNo, service, fyCode, financialYear, recalc, showError, navigate, routes])

  useEffect(() => {
    if (!config || lookups.loading) return
    const storeCode = Number(formData.StoreCode)
    const loadKey = config.useSxStockPicker
      ? `sx-${fyCode}-${storeCode}-${formData.InvDocDate}`
      : 'master'

    if (itemsLoadedRef.current === loadKey) return

    if (config.useSxStockPicker) {
      if (!storeCode) {
        lookups.setItems([])
        return
      }
      itemsLoadedRef.current = loadKey
      lookups.loadStoreStock({
        fyCode,
        dateAsOn: formData.InvDocDate || formData.InvDocDateRef,
        storeCode,
      })
    } else {
      itemsLoadedRef.current = loadKey
      lookups.loadItemMaster()
    }
  }, [
    config,
    lookups.loading,
    lookups.loadItemMaster,
    lookups.loadStoreStock,
    lookups.setItems,
    formData.StoreCode,
    formData.InvDocDate,
    formData.InvDocDateRef,
    fyCode,
  ])

  const handleHeaderChange = (next) => {
    const prevStore = Number(formData.StoreCode)
    const nextStore = Number(next.StoreCode)
    const hasLines = lines.some((l) => Number(l.IMCL4Code) > 0)

    if (prevStore > 0 && nextStore > 0 && prevStore !== nextStore && hasLines) {
      setStoreClearConfirm(next)
      return
    }

    setFormData(next)
    setDirty(true)
    recalc(lines, next)
  }

  const confirmStoreChange = () => {
    if (!storeClearConfirm) return
    itemsLoadedRef.current = null
    setFormData(storeClearConfirm)
    setLines([emptyInvDocLine()])
    setSummary({})
    setDirty(true)
    setStoreClearConfirm(null)
  }

  const handleLinesChange = useCallback(
    (nextLines) => {
      setDirty(true)
      recalc(nextLines, formDataRef.current)
    },
    [recalc]
  )

  const handleRemarksChange = (value) => {
    setFormData((prev) => ({ ...prev, Remarks: value }))
    setDirty(true)
  }

  const handleBack = () => {
    if (dirty) {
      setShowLeaveConfirm(true)
      return
    }
    navigate(routes.list)
  }

  const handleDocSearch = () => {
    const term = docSearch.trim()
    if (!term) return
    navigate(routes.list)
  }

  const handlePrint = () => {
    setPrintOpen(true)
  }

  const handleSave = async () => {
    if (!service || !config) return
    const headerErrors = validateInvDocHeader(formData, config)
    const lineErrs = validateInvDocLines(lines)
    setErrors(headerErrors)
    setLineErrors(lineErrs)

    if (Object.keys(headerErrors).length || lineErrs._form || Object.keys(lineErrs).length) {
      showError(lineErrs._form || 'Please fix validation errors before saving')
      return
    }

    setSubmitting(true)
    try {
      const activeLines = lines.filter((l) => Number(l.IMCL4Code) > 0)
      if (isEdit) {
        await service.update(formData, activeLines, user, fyCode)
        showSuccess('Document updated')
        setDirty(false)
        navigate(routes.list)
      } else {
        await service.create(formData, activeLines, user, fyCode)
        showSuccess('Document created')
        setDirty(false)
        setShowAddAnother(true)
      }
    } catch (err) {
      showError(getApiErrorMessage(err, 'Save failed'))
    } finally {
      setSubmitting(false)
    }
  }

  const resetForAnother = () => {
    setShowAddAnother(false)
    sourceLoadedRef.current = false
    itemsLoadedRef.current = null
    if (config.requiresSourceDoc) {
      navigate(routes.list)
      return
    }
    setFormData(emptyInvDocHeader(config, { fyCode, financialYear }))
    setLines([emptyInvDocLine()])
    setSummary({})
    setErrors({})
    setLineErrors({})
  }

  const formTitle = useMemo(() => {
    if (!config) return ''
    return `${config.ttCode} - ${config.label} - ${isEdit ? 'Edit' : 'Add'}`
  }, [config, isEdit])

  if (!config) {
    return <PageError message={`Unknown inventory type: ${pTranType}`} />
  }

  if (config.requiresSourceDoc && !isEdit && !pMastInvDocNo) {
    return (
      <PageError
        message="Goods Received requires a locked Store Transfer. Open the list and use Create New."
        onRetry={() => navigate(routes.list)}
      />
    )
  }

  if ((isEdit && docLoading) || lookups.loading) {
    return <PageLoader message={`Loading ${config.label}…`} />
  }

  if (isEdit && docError) {
    return <PageError message={docError} />
  }

  return (
    <div className="page page--ajv page--purchase">
      <div className="page__header">
        <h1>{formTitle}</h1>
      </div>

      <div className="purchase-form-toolbar">
        {isEdit && (
          <Button
            className="purchase-btn-outline"
            onClick={handlePrint}
            disabled={!lines.some((l) => Number(l.IMCL4Code) > 0)}
          >
            Print
          </Button>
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
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleDocSearch()
            }}
          />
          <button type="button" aria-label="Search" onClick={handleDocSearch}>
            🔍
          </button>
        </div>
        <Button
          className="purchase-btn-outline"
          type="button"
          title="Documents"
          onClick={() => navigate(routes.list)}
        >
          📁
        </Button>
        <Button className="purchase-btn-outline" onClick={handleBack}>
          ← Back
        </Button>
      </div>

      <div className="form-card">
        <InventoryFormFields
          formData={formData}
          errors={errors}
          onChange={handleHeaderChange}
          lookups={lookups}
          config={config}
          readOnly={readOnly}
          storesReadOnly={storesReadOnly}
        />

        <div className="purchase-tabs">
          <button
            type="button"
            className={`purchase-tabs__tab${activeTab === 'detail' ? ' purchase-tabs__tab--active' : ''}`}
            onClick={() => setActiveTab('detail')}
          >
            Items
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
            <InventoryLineGrid
              lines={lines}
              onChange={handleLinesChange}
              lookups={lookups}
              lineErrors={lineErrors}
              readOnly={readOnly}
              allowAddDelete={!readOnly}
              showDiscFreight={config.formFamily === 'StoreDocForm'}
              gridSearch={gridSearch}
              onGridSearchChange={setGridSearch}
            />
            <InventorySummary summary={summary} />
          </div>
        ) : (
          <PurchaseRemarks
            value={formData.Remarks}
            onChange={handleRemarksChange}
            readOnly={readOnly}
            placeholder="Enter remarks for this inventory document…"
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
        isOpen={Boolean(storeClearConfirm)}
        title="Change store?"
        message="Changing the store will clear all detail lines. Continue?"
        confirmLabel="Clear & continue"
        cancelLabel="Cancel"
        onConfirm={confirmStoreChange}
        onCancel={() => setStoreClearConfirm(null)}
      />

      <ConfirmModal
        isOpen={showAddAnother}
        title="Saved"
        message="Document saved. Add another?"
        confirmLabel="Add another"
        cancelLabel="Back to list"
        onConfirm={resetForAnother}
        onCancel={() => {
          setShowAddAnother(false)
          navigate(routes.list)
        }}
      />

      <ReportPrintModal
        isOpen={printOpen}
        title={`${config.shortLabel} — ${formData.InvDocNoF || ''}`}
        printElementId="inventory-doc-print"
        printDisabled={!formData}
        onPrintError={showError}
        onClose={() => setPrintOpen(false)}
      >
        <InventoryPrintView header={formData} lines={lines} config={config} />
      </ReportPrintModal>
    </div>
  )
}
