import FormField from '../../components/common/FormField'

/**
 * Type form fields — shared between Add, Edit, and read-only View.
 * Audit fields are hidden; typeService injects them on save/delete.
 */
export function TypeFormFields({ formData, errors, onChange, readOnly = false }) {
  const handleChange = (e) => {
    if (readOnly) return
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  return (
    <div className="user-form">
      <div className="user-form__grid">
        <FormField
          label="Type Code"
          name="TypeCode"
          value={formData.TypeCode}
          onChange={handleChange}
          disabled
        />
        <FormField
          label="Type Name"
          name="TypeName"
          value={formData.TypeName}
          onChange={handleChange}
          error={errors.TypeName}
          required
          disabled={readOnly}
          placeholder="2–100 characters"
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

/** Client-side validation before SaveUpdatetSC_IMTypeAsync */
export function validateTypeForm(formData) {
  const errors = {}
  const name = formData.TypeName?.trim() || ''

  if (!name) {
    errors.TypeName = 'Type Name is required'
  } else if (name.length < 2) {
    errors.TypeName = 'Minimum 2 characters'
  } else if (name.length > 100) {
    errors.TypeName = 'Maximum 100 characters'
  }

  return errors
}
