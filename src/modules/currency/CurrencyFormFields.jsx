import FormField from '../../components/common/FormField'

/**
 * Currency form fields — shared between Add and Edit modes.
 * Field names match MdltST_Cur (bmSmartX.MODELS.MdlSetups) for direct API mapping.
 *
 * Hidden audit fields (uName, machID, eTime, etc.) are not rendered;
 * currencyService injects audit values on save.
 */
export function CurrencyFormFields({ formData, errors, onChange }) {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  return (
    <div className="user-form">
      <div className="user-form__grid">
        <FormField
          label="Currency Code"
          name="CurCode"
          value={formData.CurCode}
          onChange={handleChange}
          disabled
        />
        <FormField
          label="Currency Name"
          name="CurName"
          value={formData.CurName}
          onChange={handleChange}
          error={errors.CurName}
          required
          placeholder="e.g. US Dollar"
        />
        <FormField
          label="Currency Abbreviation"
          name="CurAbbr"
          value={formData.CurAbbr}
          onChange={handleChange}
          error={errors.CurAbbr}
          required
          placeholder="Max 10 characters"
        />
        <FormField
          label="Exchange Rate"
          name="ExRate"
          type="number"
          value={formData.ExRate}
          onChange={handleChange}
          error={errors.ExRate}
          required
          placeholder="Must be greater than zero"
        />
        <FormField
          label="Exchange Rate Date"
          name="ExRateDate"
          type="date"
          value={formData.ExRateDate}
          onChange={handleChange}
          error={errors.ExRateDate}
          required
        />
      </div>

      <div className="user-form__checkboxes">
        <label className="checkbox-field">
          <input
            type="checkbox"
            name="IsActive"
            checked={formData.IsActive}
            onChange={handleChange}
          />
          Is Active
        </label>
        <label className="checkbox-field">
          <input
            type="checkbox"
            name="IsLocked"
            checked={formData.IsLocked}
            onChange={handleChange}
          />
          Is Locked
        </label>
      </div>
    </div>
  )
}

/** Client-side validation before SaveUpdatetST_CurAsync */
export function validateCurrencyForm(formData) {
  const errors = {}

  if (!formData.CurName?.trim()) {
    errors.CurName = 'Currency Name is required'
  }

  if (!formData.CurAbbr?.trim()) {
    errors.CurAbbr = 'Currency Abbreviation is required'
  } else if (formData.CurAbbr.length > 10) {
    errors.CurAbbr = 'Maximum 10 characters'
  }

  const rate = Number(formData.ExRate)
  if (formData.ExRate === '' || formData.ExRate === null || formData.ExRate === undefined) {
    errors.ExRate = 'Exchange Rate is required'
  } else if (Number.isNaN(rate)) {
    errors.ExRate = 'Exchange Rate must be numeric'
  } else if (rate <= 0) {
    errors.ExRate = 'Exchange Rate must be greater than zero'
  }

  if (!formData.ExRateDate?.trim()) {
    errors.ExRateDate = 'Exchange Rate Date is required'
  }

  return errors
}
