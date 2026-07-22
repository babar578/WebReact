import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { useSessionFy } from '../../hooks/useSessionFy'
import { usePurchaseLookups } from '../../hooks/usePurchaseLookups'
import { getSaleByTranType, getSaleRoutes } from '../../constants/saleRegistry'
import { getSaleService } from '../../services/saleService'
import { emptyPurchaseHeader } from '../../models/PurchaseModel'
import { recalcPurchaseDocument } from '../../utils/purchaseCalculations'
import { validatePurchaseHeader, validatePurchaseLines } from '../purchase/PurchaseFormFields'
import ConfirmModal from '../../components/common/ConfirmModal'
import { PageLoader, PageError } from '../../components/common/PageState'
import { getApiErrorMessage } from '../../utils/apiError'
import { formatNumber } from '../../utils/formatters'
import SalePosTopBar from './pos/SalePosTopBar'
import SalePosCatalog from './pos/SalePosCatalog'
import SalePosCartPanel from './pos/SalePosCartPanel'
import {
  addProductToCart,
  buildItemCategories,
  filterCatalogItems,
  getActiveLines,
  removeLine,
  renumberCartLines,
  updateLineQty,
} from './pos/salePosHelpers'

function usePosClock() {
  const [clock, setClock] = useState(() => new Date().toLocaleString())

  useEffect(() => {
    const id = setInterval(() => setClock(new Date().toLocaleString()), 30_000)
    return () => clearInterval(id)
  }, [])

  return clock
}

export default function SalePos() {
  const { pTranType } = useParams()
  const config = getSaleByTranType(pTranType)
  const navigate = useNavigate()
  const clock = usePosClock()
  const { user, financialYear } = useAuth()
  const { showSuccess, showError } = useToast()
  const { fyCode } = useSessionFy()
  const shopCode = Number(user?.shopCode ?? user?.ShopCode ?? user?.UShopCode) || 0
  const userName = user?.uName || user?.UName || ''

  const routes = useMemo(
    () => (config ? getSaleRoutes(config.pTranType) : null),
    [config]
  )
  const service = useMemo(() => (config ? getSaleService(config) : null), [config])
  const lookups = usePurchaseLookups()

  const [formData, setFormData] = useState(() =>
    config ? emptyPurchaseHeader(config, { fyCode, financialYear, shopCode, isPos: true }) : {}
  )
  const [lines, setLines] = useState([])
  const [summary, setSummary] = useState({})
  const [selectedLineId, setSelectedLineId] = useState(null)
  const [keypadValue, setKeypadValue] = useState('')
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [submitting, setSubmitting] = useState(false)
  const [showCustomerPicker, setShowCustomerPicker] = useState(false)
  const [customerSearch, setCustomerSearch] = useState('')
  const [showDiscountModal, setShowDiscountModal] = useState(false)
  const [discountInput, setDiscountInput] = useState('')
  const [showVoidConfirm, setShowVoidConfirm] = useState(false)
  const formDataRef = useRef(formData)

  useEffect(() => {
    formDataRef.current = formData
  }, [formData])

  const recalc = useCallback(
    (nextHeader, nextLines) => {
      const result = recalcPurchaseDocument(nextLines, nextHeader, { isReturn: false })
      setSummary(result.summary)
      return result.lines
    },
    []
  )

  useEffect(() => {
    if (!config) return
    setFormData(emptyPurchaseHeader(config, { fyCode, financialYear, shopCode, isPos: true }))
    setLines([])
    setSummary({})
    setSelectedLineId(null)
    setKeypadValue('')
  }, [config?.pTranType, fyCode, financialYear, shopCode])

  useEffect(() => {
    if (!config || !fyCode) return
    setFormData((prev) => (Number(prev.FYCode) === fyCode ? prev : { ...prev, FYCode: fyCode }))
  }, [config, fyCode])

  useEffect(() => {
    if (lookups.loading) return
    setFormData((prev) => {
      const next = { ...prev }
      let changed = false

      if (Number(prev.CurCode) > 0) {
        const cur = lookups.currencies.find((c) => c.code === Number(prev.CurCode))
        if (cur?.exRate != null && Number(prev.ExRate) !== Number(cur.exRate)) {
          next.ExRate = cur.exRate
          changed = true
        }
        if (!prev.CurName && cur?.name) {
          next.CurName = cur.name
          changed = true
        }
      }

      if (!Number(prev.ShopCode) && shopCode > 0) {
        const shop = lookups.shops.find((s) => s.code === shopCode)
        if (shop) {
          next.ShopCode = shop.code
          next.ShopName = shop.name
          changed = true
        }
      }

      if (!Number(prev.StoreCode) && lookups.stores.length === 1) {
        const store = lookups.stores[0]
        next.StoreCode = store.code
        next.StoreName = store.name
        changed = true
      }

      return changed ? next : prev
    })
  }, [lookups.loading, lookups.currencies, lookups.shops, lookups.stores, shopCode])

  const categories = useMemo(
    () => buildItemCategories(lookups.items),
    [lookups.items]
  )

  const catalogItems = useMemo(
    () => filterCatalogItems(lookups.items, { search, category }),
    [lookups.items, search, category]
  )

  const activeLines = useMemo(() => getActiveLines(lines), [lines])

  const filteredCustomers = useMemo(() => {
    const term = customerSearch.trim().toLowerCase()
    if (!term) return lookups.customers.slice(0, 50)
    return lookups.customers
      .filter((c) =>
        [c.code, c.name, c.abbr, c.label]
          .map((v) => String(v ?? '').toLowerCase())
          .join(' ')
          .includes(term)
      )
      .slice(0, 50)
  }, [lookups.customers, customerSearch])

  const applyLines = useCallback(
    (nextLines) => {
      const recalculated = recalc(formDataRef.current, nextLines)
      setLines(recalculated)
      return recalculated
    },
    [recalc]
  )

  const handleSelectProduct = (item) => {
    const next = addProductToCart(lines, item, lookups.taxes)
    const recalculated = applyLines(next)
    const added = recalculated.find((l) => Number(l.IMCL4Code) === Number(item.code))
    if (added) {
      setSelectedLineId(added._id)
      setKeypadValue(String(added.Qty ?? '1'))
    }
  }

  const handleSelectLine = (lineId) => {
    setSelectedLineId(lineId)
    const line = lines.find((l) => l._id === lineId)
    setKeypadValue(line ? String(line.Qty ?? '') : '')
  }

  const handleKeypadApply = () => {
    if (!selectedLineId) return
    const qty = Number(keypadValue)
    if (!qty || qty <= 0) {
      showError('Enter a valid quantity')
      return
    }
    const next = updateLineQty(lines, selectedLineId, qty)
    applyLines(next)
  }

  const handleRemoveLine = (lineId) => {
    const next = renumberCartLines(removeLine(activeLines, lineId))
    applyLines(next)
    if (selectedLineId === lineId) {
      setSelectedLineId(null)
      setKeypadValue('')
    }
  }

  const handleCustomerPick = (customer) => {
    setFormData((prev) => {
      const next = {
        ...prev,
        GLCL4Code: customer.code,
        GLCL4Name: customer.name,
        GLCL4Abbr: customer.abbr || '',
        PAddress: customer.pAddress || prev.PAddress,
        CPerson: customer.name || prev.CPerson,
      }
      setLines((prevLines) => recalc(next, prevLines))
      return next
    })
    setShowCustomerPicker(false)
    setCustomerSearch('')
  }

  const handleApplyDiscount = () => {
    const amount = Number(discountInput) || 0
    setFormData((prev) => {
      const next = { ...prev, DiscAmtM: amount }
      setLines((prevLines) => recalc(next, prevLines))
      return next
    })
    setShowDiscountModal(false)
  }

  const resetTransaction = () => {
    setFormData(emptyPurchaseHeader(config, { fyCode, financialYear, shopCode, isPos: true }))
    setLines([])
    setSummary({})
    setSelectedLineId(null)
    setKeypadValue('')
    setSearch('')
    setCategory('All')
  }

  const handleVoid = () => {
    resetTransaction()
    setShowVoidConfirm(false)
  }

  const handlePay = async () => {
    if (!fyCode) {
      showError('Financial year is required')
      return
    }
    if (!Number(formData.StoreCode)) {
      showError('Store is required — check store setup for this shop')
      return
    }
    if (!Number(formData.ShopCode)) {
      showError('Shop is required')
      return
    }

    const headerErrors = validatePurchaseHeader(formData, financialYear, {
      isReturn: false,
      labels: { party: 'Customer', invDate: 'Sale Date' },
      skipParty: true,
    })
    const lineErrs = validatePurchaseLines(activeLines, { isReturn: false })

    if (Object.keys(headerErrors).length || Object.keys(lineErrs).length) {
      const firstHeader = Object.values(headerErrors)[0]
      const firstLine = lineErrs._lines || Object.values(lineErrs).flatMap((r) => Object.values(r || {}))[0]
      showError(firstHeader || firstLine || 'Please complete the transaction before payment')
      return
    }

    setSubmitting(true)
    try {
      const payload = {
        ...formData,
        IsPOS: true,
        xAmtNet: summary.xAmtNet,
        FYCode: fyCode,
      }
      await service.create(payload, activeLines, user, fyCode)
      showSuccess('Sale completed successfully')
      resetTransaction()
    } catch (err) {
      showError(getApiErrorMessage(err, 'Payment failed'))
    } finally {
      setSubmitting(false)
    }
  }

  if (!config) {
    return <PageError message={`Unknown sale type: ${pTranType}`} />
  }

  if (lookups.loading) {
    return <PageLoader message="Loading point of sale…" />
  }

  const totalDue = Number(summary.xAmtNet) || 0

  return (
    <div className="pos-screen">
      <SalePosTopBar
        shopName={formData.ShopName}
        storeName={formData.StoreName}
        userName={userName}
        registerLabel={config.shortLabel}
        listRoute={routes?.list}
        clock={clock}
      />

      <div className="pos-screen__body">
        <SalePosCatalog
          categories={categories}
          activeCategory={category}
          onCategoryChange={setCategory}
          search={search}
          onSearchChange={setSearch}
          items={catalogItems}
          loading={lookups.itemsLoading}
          error={lookups.itemsError}
          onSelectProduct={handleSelectProduct}
        />

        <SalePosCartPanel
          lines={activeLines}
          selectedLineId={selectedLineId}
          onSelectLine={handleSelectLine}
          onRemoveLine={handleRemoveLine}
          summary={summary}
          customers={lookups.customers}
          customersLoading={lookups.customersLoading}
          customerCode={formData.GLCL4Code}
          customerName={formData.GLCL4Name}
          onOpenCustomerPicker={() => setShowCustomerPicker(true)}
          keypadValue={keypadValue}
          onKeypadChange={setKeypadValue}
          onKeypadApply={handleKeypadApply}
        />
      </div>

      <footer className="pos-actionbar">
        <div className="pos-actionbar__secondary">
          <button
            type="button"
            className="pos-actionbar__btn"
            disabled={!activeLines.length}
            onClick={() => setShowVoidConfirm(true)}
          >
            Void transaction
          </button>
          <button
            type="button"
            className="pos-actionbar__btn"
            disabled={!activeLines.length}
            onClick={() => {
              setDiscountInput(String(formData.DiscAmtM || ''))
              setShowDiscountModal(true)
            }}
          >
            Discount
          </button>
          <button
            type="button"
            className="pos-actionbar__btn"
            onClick={() => navigate(routes.list)}
          >
            Suspend
          </button>
        </div>

        <div className="pos-actionbar__pay-wrap">
          <div className="pos-actionbar__due">
            <span className="pos-actionbar__due-label">Total</span>
            <span className="pos-actionbar__due-amount">{formatNumber(totalDue)}</span>
          </div>
          <button
            type="button"
            className="pos-actionbar__pay"
            disabled={submitting || !activeLines.length}
            onClick={handlePay}
          >
            {submitting ? 'Processing…' : 'Pay'}
          </button>
        </div>
      </footer>

      <ConfirmModal
        isOpen={showVoidConfirm}
        title="Void transaction"
        message="Clear all lines and start a new transaction?"
        confirmLabel="Void"
        cancelLabel="Cancel"
        onConfirm={handleVoid}
        onCancel={() => setShowVoidConfirm(false)}
      />

      {showDiscountModal && (
        <div className="pos-modal-overlay" onClick={() => setShowDiscountModal(false)}>
          <div
            className="pos-modal"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Discount amount"
          >
            <h3 className="pos-modal__title">Header discount</h3>
            <label className="pos-modal__label">
              Discount amount
              <input
                type="number"
                className="pos-modal__input"
                min="0"
                step="0.01"
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                autoFocus
              />
            </label>
            <div className="pos-modal__actions">
              <button type="button" className="pos-actionbar__btn" onClick={() => setShowDiscountModal(false)}>
                Cancel
              </button>
              <button type="button" className="pos-keypad__apply" onClick={handleApplyDiscount}>
                Apply
              </button>
            </div>
          </div>
        </div>
      )}

      {showCustomerPicker && (
        <div className="pos-modal-overlay" onClick={() => setShowCustomerPicker(false)}>
          <div
            className="pos-modal pos-modal--wide"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label="Select customer"
          >
            <h3 className="pos-modal__title">Select customer</h3>
            <input
              type="search"
              className="pos-modal__input"
              placeholder="Search customer…"
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
              autoFocus
            />
            <div className="pos-modal__list">
              <button
                type="button"
                className="pos-modal__list-item"
                onClick={() => {
                  setFormData((prev) => ({
                    ...prev,
                    GLCL4Code: 0,
                    GLCL4Name: '',
                    GLCL4Abbr: '',
                  }))
                  setShowCustomerPicker(false)
                }}
              >
                Walk-in customer
              </button>
              {filteredCustomers.map((c) => (
                <button
                  key={c.code}
                  type="button"
                  className="pos-modal__list-item"
                  onClick={() => handleCustomerPick(c)}
                >
                  <span>{c.name}</span>
                  <span className="pos-modal__list-meta">{c.code}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
