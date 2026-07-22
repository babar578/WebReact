import { useCallback, useEffect, useMemo, useState } from 'react'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useSessionFy } from '../../hooks/useSessionFy'
import { useItemReport } from '../../hooks/useItemReport'
import { useItemReportLookups } from '../../hooks/useItemReportLookups'
import { INVENTORY_REPORT_REGISTRY } from '../../constants/inventoryReportRegistry'
import {
  emptyItemReportCriteria,
  validateItemReportCriteria,
} from '../../models/ItemReportCriteriaModel'
import { sortItemTrialRows } from '../../utils/itemTrialPrintUtils'
import { PageLoader, PageError, EmptyState } from '../../components/common/PageState'
import { getApiErrorMessage } from '../../utils/apiError'
import ItemReportCriteriaForm from './ItemReportCriteriaForm'
import ItemReportResultPanel from './components/ItemReportResultPanel'
import ItemTrialBodyView from './components/ItemTrialBodyView'
import ItemTrialPrintView from './components/ItemTrialPrintView'

const CONFIG = INVENTORY_REPORT_REGISTRY['item-trial']

export default function ItemTrialReport() {
  const { user, financialYear } = useAuth()
  const { showError } = useToast()
  const { fyCode } = useSessionFy()
  const { rows, loading, error, hasRun, runReport } = useItemReport(CONFIG)
  const lookups = useItemReportLookups()

  const [activeTab, setActiveTab] = useState(0)
  const [criteria, setCriteria] = useState(() =>
    emptyItemReportCriteria({ fyCode, financialYear })
  )
  const [criteriaErrors, setCriteriaErrors] = useState({})
  const [itemDisplayName, setItemDisplayName] = useState('')

  const companyName = user?.compName || user?.CompName || user?.companyName || 'bmSmartX'
  const companyAddress = user?.compAddress || user?.CompAddress || ''

  const storeDisplayName = useMemo(
    () => lookups.stores.find((s) => Number(s.code) === Number(criteria.StoreCode))?.name || '',
    [lookups.stores, criteria.StoreCode]
  )

  useEffect(() => {
    if (fyCode) setCriteria((prev) => ({ ...prev, FYCode: fyCode }))
  }, [fyCode])

  useEffect(() => {
    if (!lookups.currencies.length) return
    setCriteria((prev) => {
      if (prev.CurCode && lookups.currencies.some((c) => c.code === prev.CurCode)) return prev
      const first = lookups.currencies[0]
      return first ? { ...prev, CurCode: first.code } : prev
    })
  }, [lookups.currencies])

  useEffect(() => {
    if (!lookups.stores.length) return
    setCriteria((prev) => {
      if (
        Number(prev.StoreCode) > 0 &&
        lookups.stores.some((s) => Number(s.code) === Number(prev.StoreCode))
      ) {
        return prev
      }
      const first = lookups.stores[0]
      return first ? { ...prev, StoreCode: first.code } : prev
    })
  }, [lookups.stores])

  const handleChange = useCallback((field, value) => {
    setCriteria((prev) => ({ ...prev, [field]: value }))
    setCriteriaErrors((prev) => ({ ...prev, [field]: undefined }))
  }, [])

  const handleRunReport = useCallback(async () => {
    const nextCriteria = { ...criteria, FYCode: fyCode || criteria.FYCode }
    const errors = validateItemReportCriteria(nextCriteria)
    setCriteriaErrors(errors)
    if (Object.keys(errors).length) return

    try {
      await runReport(nextCriteria)
      setActiveTab(1)
    } catch (err) {
      showError(getApiErrorMessage(err, 'Failed to run item trial report'))
    }
  }, [criteria, fyCode, runReport, showError])

  const resultRows = useMemo(() => sortItemTrialRows(rows), [rows])

  return (
    <div className="page page--ajv page--report page--item-report">
      <header className="page__header page__header--row">
        <div>
          <h1>{CONFIG.label}</h1>
          <p className="page__subtitle">Inventory item summary / trial — ComReport</p>
        </div>
      </header>

      <div className="report-tabs">
        <button
          type="button"
          className={`report-tabs__tab${activeTab === 0 ? ' report-tabs__tab--active' : ''}`}
          onClick={() => setActiveTab(0)}
        >
          Report Criteria
        </button>
        <button
          type="button"
          className={`report-tabs__tab${activeTab === 1 ? ' report-tabs__tab--active' : ''}`}
          onClick={() => hasRun && setActiveTab(1)}
          disabled={!hasRun}
        >
          Result
        </button>
      </div>

      {activeTab === 0 && (
        <ItemReportCriteriaForm
          criteria={criteria}
          errors={criteriaErrors}
          financialYear={financialYear}
          currencies={lookups.currencies}
          stores={lookups.stores}
          items={lookups.items}
          currenciesLoading={lookups.currenciesLoading}
          storesLoading={lookups.storesLoading}
          itemsLoading={lookups.itemsLoading}
          currenciesError={lookups.currenciesError}
          storesError={lookups.storesError}
          itemsError={lookups.itemsError}
          itemDisplayName={itemDisplayName}
          showByReferenceDate
          loading={loading}
          onChange={handleChange}
          onItemNameChange={setItemDisplayName}
          onRun={handleRunReport}
        />
      )}

      {activeTab === 1 && (
        <>
          {loading && <PageLoader message="Please Wait..." />}
          {error && hasRun && <PageError message={error} onRetry={handleRunReport} />}
          {!loading && hasRun && !error && resultRows.length === 0 && (
            <EmptyState message="No item trial rows found for the selected criteria." />
          )}
          {!loading && hasRun && !error && resultRows.length > 0 && (
            <ItemReportResultPanel
              criteria={criteria}
              storeName={storeDisplayName}
              itemName={itemDisplayName}
              showByReferenceDate
              onGoBack={() => setActiveTab(0)}
              detailContent={<ItemTrialBodyView rows={resultRows} />}
              printElementId="item-trial-print"
              printDisabled={!resultRows.length}
              printContent={
                <ItemTrialPrintView
                  rows={resultRows}
                  criteria={criteria}
                  config={CONFIG}
                  companyName={companyName}
                  companyAddress={companyAddress}
                />
              }
            />
          )}
        </>
      )}
    </div>
  )
}
