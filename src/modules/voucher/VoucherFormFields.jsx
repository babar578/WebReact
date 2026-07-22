import FormField from '../../components/common/FormField'
import LookupDropdown from '../../components/common/LookupDropdown'
import { BASE_CURRENCY_CODE } from '../../models/VoucherModel'
import { isDateInFinancialYear } from '../../utils/fyDates'
import { isValidDateInput } from '../../models/CurrencyModel'

const MAX_EX_RATE = 9999999
const MAX_AMOUNT = 999999999

/**
 * Section 1 — Voucher header fields.
 * Currency selection auto-updates exchange rate via parent onChange handler.
 */
export default function VoucherFormFields({
  formData,
  errors,
  onChange,
  currencyOptions = [],
  currencyLoading = false,
  readOnly = false,
  sectionTitle = 'Header',
}) {
  const exRateDisabled =
    readOnly || Number(formData.CurCode) === BASE_CURRENCY_CODE

  const hasDocNo = Boolean(formData.DocNo?.trim())

  return (
    <section className="form-section form-section--ajv-panel form-section--ajv-header">
      <h2 className="form-section__title form-section__title--reverse">{sectionTitle}</h2>
      <div className="ajv-header-fields">
        <div className="ajv-header-row user-form__grid user-form__grid--ajv-row1">
          <FormField
            label="Voucher #"
            name="VrNoF"
            value={formData.VrNoF}
            onChange={() => {}}
            disabled
          />
          <FormField
            label="Voucher Date"
            name="VrDate"
            type="date"
            value={formData.VrDate}
            onChange={(e) => onChange('VrDate', e.target.value)}
            error={errors.VrDate}
            required
            disabled={readOnly}
          />
          <LookupDropdown
            label="Currency"
            name="CurCode"
            value={formData.CurCode}
            options={currencyOptions}
            loading={currencyLoading}
            onSelect={({ code, option }) => {
              onChange('CurCode', code)
              if (option?.name) onChange('CurName', option.name)
              if (option?.exRate != null) onChange('ExRate', option.exRate)
            }}
            error={errors.CurCode}
            required
            readOnly={readOnly}
            displayName={formData.CurName}
            placeholder="Select currency (Code | Name | Rate)..."
          />
          <FormField
            label="Exchange Rate"
            name="ExRate"
            type="number"
            step="any"
            min="0"
            value={formData.ExRate}
            onChange={(e) => onChange('ExRate', e.target.value)}
            error={errors.ExRate}
            disabled={exRateDisabled}
            required
          />
        </div>
        <div className="ajv-header-row ajv-header-row--alt user-form__grid user-form__grid--ajv-row2">
          <FormField
            label="Doc. #"
            name="DocNo"
            value={formData.DocNo}
            onChange={(e) => onChange('DocNo', e.target.value)}
            disabled={readOnly}
          />
          <FormField
            label="Doc. Date"
            name="DocDate"
            type="date"
            value={hasDocNo ? formData.DocDate || '' : ''}
            onChange={(e) => onChange('DocDate', e.target.value)}
            error={errors.DocDate}
            disabled={readOnly || !hasDocNo}
          />
          <FormField
            label="Due Date"
            name="DueDate"
            type="date"
            value={formData.DueDate}
            onChange={(e) => onChange('DueDate', e.target.value)}
            error={errors.DueDate}
            required
            disabled={readOnly}
          />
        </div>
      </div>
    </section>
  )
}

/**
 * Header validation — required dates, currency, exchange rate bounds, FY scope.
 */
export function validateVoucherHeader(formData, financialYear) {
  const errors = {}

  if (!formData.VrDate) {
    errors.VrDate = 'Voucher date is required'
  } else if (financialYear && !isDateInFinancialYear(formData.VrDate, financialYear)) {
    errors.VrDate = 'Voucher date must be within the active financial year'
  }

  if (!formData.DueDate) {
    errors.DueDate = 'Due date is required'
  } else if (financialYear && !isDateInFinancialYear(formData.DueDate, financialYear)) {
    errors.DueDate = 'Due date must be within the active financial year'
  }

  if (!formData.CurCode) {
    errors.CurCode = 'Currency is required'
  }

  const exRate = Number(formData.ExRate)
  if (!exRate || exRate <= 0) {
    errors.ExRate = 'Exchange rate must be greater than zero'
  } else if (exRate >= MAX_EX_RATE) {
    errors.ExRate = `Exchange rate must be less than ${MAX_EX_RATE}`
  }

  const hasDocNo = Boolean(formData.DocNo?.trim())
  const docDate = (formData.DocDate || '').trim()

  if (!hasDocNo && docDate) {
    // Coupling rule — cleared on save; block only if still present in form state
    errors.DocDate = 'Doc date must be empty when doc no is empty'
  } else if (docDate) {
    if (!isValidDateInput(docDate)) {
      errors.DocDate = 'Enter a valid doc date'
    } else if (financialYear && !isDateInFinancialYear(docDate, financialYear)) {
      errors.DocDate = 'Doc date must be within the active financial year'
    }
  }

  return errors
}

export { MAX_AMOUNT }
