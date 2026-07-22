import FormField from '../../components/common/FormField'
import LookupDropdown from '../../components/common/LookupDropdown'
import { BASE_CURRENCY_CODE } from '../../models/PurchaseModel'
import { isDateInFinancialYear } from '../../utils/fyDates'

export function validatePurchaseHeader(formData, financialYear, { isReturn = false, labels = {}, skipParty = false } = {}) {
  const errors = {}
  const invDateLabel = labels.invDate || 'Purchase date'
  const partyLabel = labels.party || 'Supplier'

  if (!formData.SPInvDate) errors.SPInvDate = `${invDateLabel} is required`
  else if (financialYear && !isDateInFinancialYear(formData.SPInvDate, financialYear)) {
    errors.SPInvDate = `${invDateLabel} must be within the active financial year`
  }

  if (!formData.DueDate) errors.DueDate = 'Due date is required'
  if (!Number(formData.StoreCode)) errors.StoreCode = 'Store is required'
  if (!Number(formData.ShopCode)) errors.ShopCode = 'Shop is required'
  if (!skipParty && !Number(formData.GLCL4Code)) errors.GLCL4Code = `${partyLabel} is required`
  if (!Number(formData.CurCode)) errors.CurCode = 'Currency is required'

  const exRate = Number(formData.ExRate)
  if (!exRate || exRate <= 0) errors.ExRate = 'Rate must be greater than zero'

  if (isReturn && !Number(formData.RefDocNo) && !formData.RefDocNoF) {
    errors.RefDocNoF = 'Source invoice is required for returns'
  }

  return errors
}

export function validatePurchaseLines(lines, { isReturn = false } = {}) {
  const errors = {}
  const active = (lines || []).filter((l) => Number(l.IMCL4Code) > 0)

  if (active.length === 0) {
    errors._lines = 'At least one detail line is required'
    return errors
  }

  active.forEach((line) => {
    const rowKey = `line_${line._id}`
    const rowErrors = {}
    const qtyField = isReturn ? 'QtyCleared' : 'Qty'
    const qty = isReturn ? Number(line.QtyCleared) : Number(line.Qty)

    if (!qty || qty <= 0) {
      rowErrors[qtyField] = isReturn
        ? 'Qty Rtn must be greater than zero'
        : 'Qty is required'
    } else if (isReturn) {
      const available = Number(line.xQtyBal ?? line.Qty) || 0
      if (qty > available) {
        rowErrors[qtyField] = `Qty Rtn cannot exceed available qty (${available})`
      }
    }
    if (!Number(line.Rate)) rowErrors.Rate = 'Rate is required'
    if (line.IsSrNoRequired && !String(line.SrNo || '').trim()) {
      rowErrors.SrNo = 'Serial number is required for this item'
    }
    if (Object.keys(rowErrors).length) errors[rowKey] = rowErrors
  })

  if (isReturn) {
    const hasReturnQty = active.some((l) => (Number(l.QtyCleared) || 0) > 0)
    if (!hasReturnQty) errors._lines = 'At least one line must have Qty Rtn > 0'
  }

  return errors
}

export default function PurchaseFormFields({
  formData,
  errors,
  onChange,
  lookups,
  readOnly = false,
  isReturn = false,
  labels = {},
}) {
  const partyLabel = labels.party || 'Supplier'
  const invDateLabel = labels.invDate || 'Purchase Date'
  const refDateLabel = labels.refDate || 'Purchase Reference Date'
  const partyPlaceholder = partyLabel === 'Customer' ? 'Select customer…' : 'Select supplier…'
  const {
    currencies = [],
    stores = [],
    suppliers = [],
    shops = [],
    loading: lookupsLoading = false,
    suppliersLoading = false,
    currencyError = null,
    shopsError = null,
    storesError = null,
  } = lookups || {}

  const exRateDisabled =
    readOnly || Number(formData.CurCode) === BASE_CURRENCY_CODE

  const hasDocNo = Boolean(formData.DocNo?.trim())

  const patch = (patchFields) => onChange({ ...formData, ...patchFields })

  const handleSupplierSelect = ({ code, name, option }) => {
    const opt = option || {}
    onChange({
      ...formData,
      GLCL4Code: code,
      GLCL4Name: name,
      GLCL4Abbr: opt.abbr || '',
      PAddress: opt.pAddress || formData.PAddress,
      NTNNo: opt.ntnNo || formData.NTNNo,
      GSTNo: opt.gstNo || formData.GSTNo,
      Mobile: opt.mobile || formData.Mobile,
      CPerson: name || formData.CPerson,
    })
  }

  const handleCurrencySelect = ({ code, name, option }) => {
    onChange({
      ...formData,
      CurCode: code,
      CurName: name,
      ExRate: option?.exRate ?? formData.ExRate ?? 1,
    })
  }

  const handleShopSelect = ({ code, name }) => {
    onChange({
      ...formData,
      ShopCode: code,
      ShopName: name,
    })
  }

  const handleStoreSelect = ({ code, name }) => {
    onChange({
      ...formData,
      StoreCode: code,
      StoreName: name,
    })
  }

  return (
    <div className="purchase-header-panels">
      <div className="purchase-header-panel purchase-header-panel--primary">
        <div className="purchase-section-badge">I</div>
        <div className="purchase-header-grid">
          <FormField
            label="Invoice #"
            name="SPInvNoF"
            value={formData.SPInvNoF || ''}
            onChange={() => {}}
            disabled
            placeholder="Auto-generated on save"
          />

          <FormField
            label={invDateLabel}
            name="SPInvDate"
            type="date"
            value={formData.SPInvDate || ''}
            onChange={(e) => patch({ SPInvDate: e.target.value })}
            error={errors.SPInvDate}
            required
            disabled={readOnly}
          />

          <FormField
            label={refDateLabel}
            name="RefDate"
            type="date"
            value={formData.RefDate || ''}
            onChange={(e) => patch({ RefDate: e.target.value })}
            disabled={readOnly}
          />

          <LookupDropdown
            label={partyLabel}
            name="GLCL4Code"
            value={formData.GLCL4Code}
            displayName={formData.GLCL4Name}
            options={suppliers}
            loading={suppliersLoading}
            placeholder={partyPlaceholder}
            readOnly={readOnly}
            error={errors.GLCL4Code}
            required
            onSelect={handleSupplierSelect}
          />

          <LookupDropdown
            label="Shop"
            name="ShopCode"
            value={formData.ShopCode}
            displayName={formData.ShopName}
            options={shops}
            loading={lookupsLoading}
            placeholder={shops.length ? 'Select shop…' : 'Loading shops…'}
            readOnly={readOnly}
            error={errors.ShopCode || shopsError}
            required
            onSelect={handleShopSelect}
          />

          <LookupDropdown
            label="Store"
            name="StoreCode"
            value={formData.StoreCode}
            displayName={formData.StoreName}
            options={stores}
            loading={lookupsLoading}
            placeholder={stores.length ? 'Select store…' : 'Loading stores…'}
            readOnly={readOnly}
            error={errors.StoreCode || storesError}
            required
            onSelect={handleStoreSelect}
          />

          <LookupDropdown
            label="Currency"
            name="CurCode"
            value={formData.CurCode}
            displayName={formData.CurName}
            options={currencies}
            loading={lookupsLoading}
            placeholder={currencies.length ? 'Select currency…' : 'Loading currencies…'}
            readOnly={readOnly}
            error={errors.CurCode || currencyError}
            required
            onSelect={handleCurrencySelect}
          />

          <FormField
            label="Rate"
            name="ExRate"
            type="number"
            step="any"
            min="0"
            value={formData.ExRate ?? ''}
            onChange={(e) => patch({ ExRate: e.target.value })}
            error={errors.ExRate}
            disabled={exRateDisabled}
            required
          />

          <FormField
            label="Discount Amount"
            name="DiscAmtM"
            type="number"
            step="0.01"
            value={formData.DiscAmtM ?? ''}
            onChange={(e) => patch({ DiscAmtM: e.target.value })}
            disabled={readOnly}
          />

          {isReturn && (
            <FormField
              label="Source Invoice"
              name="RefDocNoF"
              value={formData.RefDocNoF || ''}
              onChange={() => {}}
              disabled
              error={errors.RefDocNoF}
            />
          )}
        </div>
      </div>

      <div className="purchase-header-panel purchase-header-panel--secondary">
        <div className="purchase-section-badge">II</div>
        <div className="purchase-header-grid">
          <FormField
            label="Document #"
            name="DocNo"
            value={formData.DocNo || ''}
            onChange={(e) => patch({ DocNo: e.target.value })}
            disabled={readOnly}
          />

          <FormField
            label="Document Date"
            name="DocDate"
            type="date"
            value={hasDocNo ? formData.DocDate || '' : ''}
            onChange={(e) => patch({ DocDate: e.target.value })}
            disabled={readOnly || !hasDocNo}
          />

          <FormField
            label="Due Date"
            name="DueDate"
            type="date"
            value={formData.DueDate || ''}
            onChange={(e) => patch({ DueDate: e.target.value })}
            error={errors.DueDate}
            required
            disabled={readOnly}
          />

          <FormField
            label="Contact Person"
            name="CPerson"
            value={formData.CPerson || ''}
            onChange={(e) => patch({ CPerson: e.target.value })}
            disabled={readOnly}
          />
        </div>
      </div>
    </div>
  )
}
