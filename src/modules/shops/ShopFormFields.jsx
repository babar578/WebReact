import FormField from '../../components/common/FormField'
import GlAccountSelect from '../../components/common/GlAccountSelect'

/**
 * Shop form fields — shared between Add, Edit, and read-only View.
 *
 * Layout:
 *   1. Basic Information
 *   2. Account & Hierarchy (GL CL4 + Parent Shop)
 *   3. Status
 *
 * GL: GlAccountSelect + glAccountLookupService
 * Parent Shop: dropdown via shopLookupService
 * Audit fields are hidden; shopService injects them on save/delete.
 */
export function ShopFormFields({
  formData,
  errors,
  onChange,
  readOnly = false,
  glAccountOptions = [],
  glAccountsLoading = false,
  parentShopOptions = [],
  parentShopsLoading = false,
}) {
  const handleChange = (e) => {
    if (readOnly) return
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  const handleGlSelect = ({ code, name }) => {
    if (readOnly) return
    onChange({
      GLCL4Code: code,
      GLCL4Name: name,
    })
  }

  const handleParentShopChange = (e) => {
    if (readOnly) return
    onChange('MShopCode', Number(e.target.value) || 0)
  }

  const parentDisplayName =
    parentShopOptions.find((o) => Number(o.code) === Number(formData.MShopCode))?.name || ''

  return (
    <div className="user-form">
      <section className="form-section">
        <h3 className="form-section__title">Basic Information</h3>
        <div className="user-form__grid">
          <FormField
            label="Shop Code"
            name="ShopCode"
            value={formData.ShopCode}
            onChange={handleChange}
            disabled
          />
          <FormField
            label="Shop Name"
            name="ShopName"
            value={formData.ShopName}
            onChange={handleChange}
            error={errors.ShopName}
            required
            disabled={readOnly}
            placeholder="2–100 characters"
          />
        </div>
      </section>

      <section className="form-section">
        <h3 className="form-section__title">Account & Hierarchy</h3>
        <div className="user-form__grid">
          <GlAccountSelect
            label="GL CL4 Account"
            name="GLCL4Code"
            value={formData.GLCL4Code || ''}
            displayName={formData.GLCL4Name}
            options={glAccountOptions}
            loading={glAccountsLoading}
            readOnly={readOnly}
            error={errors.GLCL4Code}
            onSelect={handleGlSelect}
          />
          {readOnly ? (
            <FormField
              label="Parent Shop"
              name="MShopCode"
              value={parentDisplayName || (formData.MShopCode ? `Shop #${formData.MShopCode}` : '—')}
              onChange={() => {}}
              disabled
            />
          ) : (
            <FormField
              label="Parent Shop"
              name="MShopCode"
              as="select"
              value={formData.MShopCode || ''}
              onChange={handleParentShopChange}
              error={errors.MShopCode}
              disabled={parentShopsLoading}
            >
              <option value="">
                {parentShopsLoading ? 'Loading shops...' : 'None (root shop)'}
              </option>
              {parentShopOptions.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </FormField>
          )}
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

/** Client-side validation before SaveUpdatetST_ShopsAsync */
export function validateShopForm(formData) {
  const errors = {}
  const name = formData.ShopName?.trim() || ''

  if (!name) {
    errors.ShopName = 'Shop Name is required'
  } else if (name.length < 2) {
    errors.ShopName = 'Minimum 2 characters'
  } else if (name.length > 100) {
    errors.ShopName = 'Maximum 100 characters'
  }

  return errors
}
