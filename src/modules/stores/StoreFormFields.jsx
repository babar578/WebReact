import FormField from '../../components/common/FormField'

/**
 * Store form fields — shared between Add, Edit, and read-only View.
 * Audit fields are hidden; storeService injects them on save/delete.
 */
export function StoreFormFields({ formData, errors, onChange, readOnly = false }) {
  const handleChange = (e) => {
    if (readOnly) return
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  return (
    <div className="user-form">
      <div className="user-form__grid">
        <FormField
          label="Store Code"
          name="StoreCode"
          value={formData.StoreCode}
          onChange={handleChange}
          disabled
        />
        <FormField
          label="Store Name"
          name="StoreName"
          value={formData.StoreName}
          onChange={handleChange}
          error={errors.StoreName}
          required
          disabled={readOnly}
          placeholder="Required — max 100 characters"
        />
      </div>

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
    </div>
  )
}

/** Client-side validation before SaveUpdatetSC_IMStoreAsync */
export function validateStoreForm(formData) {
  const errors = {}
  const name = formData.StoreName?.trim() || ''

  if (!name) {
    errors.StoreName = 'Store Name is required'
  } else if (name.length > 100) {
    errors.StoreName = 'Maximum 100 characters'
  }

  return errors
}
