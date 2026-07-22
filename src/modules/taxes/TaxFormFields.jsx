import FormField from '../../components/common/FormField'
import GlAccountSelect from '../../components/common/GlAccountSelect'
import { TAX_GL_FIELD_PAIRS } from '../../models/TaxModel'

/**
 * Tax form fields — shared between Add, Edit, and read-only View.
 *
 * Layout:
 *   1. Basic Information
 *   2. GL Account Mapping (GlAccountSelect + glAccountLookupService)
 *   3. Status
 *
 * Tax Type dropdown uses taxTypeLookupService — swap when API is available.
 * Audit fields are hidden; taxService injects them on save.
 */
export function TaxFormFields({
  formData,
  errors,
  onChange,
  readOnly = false,
  glAccountOptions = [],
  glAccountsLoading = false,
  taxTypeOptions = [],
  taxTypesLoading = false,
}) {
  const handleChange = (e) => {
    if (readOnly) return
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  const handleGlSelect = (codeField, nameField, { code, name }) => {
    if (readOnly) return
    onChange({
      [codeField]: code,
      [nameField]: name,
    })
  }

  return (
    <div className="user-form">
      <section className="form-section">
        <h3 className="form-section__title">Basic Information</h3>
        <div className="user-form__grid">
          <FormField
            label="Tax Code"
            name="TaxCode"
            value={formData.TaxCode}
            onChange={handleChange}
            disabled
          />
          <FormField
            label="Tax Name"
            name="TaxName"
            value={formData.TaxName}
            onChange={handleChange}
            error={errors.TaxName}
            required
            disabled={readOnly}
            placeholder="Enter tax name"
          />
          <FormField
            label="Tax Percentage"
            name="TaxPer"
            type="number"
            value={formData.TaxPer}
            onChange={handleChange}
            error={errors.TaxPer}
            required
            disabled={readOnly}
            placeholder="0–100"
          />
          <FormField
            label="Tax Type"
            name="TaxType"
            as="select"
            value={formData.TaxType || ''}
            onChange={handleChange}
            error={errors.TaxType}
            required
            disabled={readOnly || taxTypesLoading}
          >
            <option value="">{taxTypesLoading ? 'Loading types...' : 'Select tax type...'}</option>
            {taxTypeOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </FormField>
        </div>
      </section>

      <section className="form-section">
        <h3 className="form-section__title">GL Account Mapping</h3>
        <div className="user-form__grid">
          {TAX_GL_FIELD_PAIRS.map(({ code, name, label }) => (
            <GlAccountSelect
              key={code}
              label={label}
              name={code}
              value={formData[code] || ''}
              displayName={formData[name]}
              options={glAccountOptions}
              loading={glAccountsLoading}
              readOnly={readOnly}
              error={errors[code]}
              onSelect={(selection) => handleGlSelect(code, name, selection)}
            />
          ))}
        </div>
      </section>

      <section className="form-section">
        <h3 className="form-section__title">Status</h3>
        <div className="user-form__checkboxes">
          <label className="checkbox-field">
            <input
              type="checkbox"
              name="IsActive"
              checked={formData.IsActive}
              onChange={handleChange}
              disabled={readOnly}
            />
            Is Active
          </label>
          <label className="checkbox-field">
            <input
              type="checkbox"
              name="IsLocked"
              checked={formData.IsLocked}
              onChange={handleChange}
              disabled={readOnly}
            />
            Is Locked
          </label>
        </div>
      </section>
    </div>
  )
}

/** Client-side validation before SaveUpdatetSTI_TaxesAsync */
export function validateTaxForm(formData) {
  const errors = {}
  const name = formData.TaxName?.trim() || ''
  const taxPerRaw = formData.TaxPer
  const taxPer = taxPerRaw === '' || taxPerRaw == null ? NaN : Number(taxPerRaw)
  const taxType = formData.TaxType?.trim() || ''

  if (!name) {
    errors.TaxName = 'Tax Name is required'
  }

  if (taxPerRaw === '' || taxPerRaw == null || Number.isNaN(taxPer)) {
    errors.TaxPer = 'Tax Percentage is required'
  } else if (taxPer < 0) {
    errors.TaxPer = 'Minimum value is 0'
  } else if (taxPer > 100) {
    errors.TaxPer = 'Maximum value is 100'
  }

  if (!taxType) {
    errors.TaxType = 'Tax Type is required'
  }

  return errors
}
