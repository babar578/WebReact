import FormField from '../../components/common/FormField'

/**
 * Unit form fields — shared between Add, Edit, and read-only View.
 * Audit fields are hidden; unitService injects them on save/delete.
 */
export function UnitFormFields({ formData, errors, onChange, readOnly = false }) {
  const handleChange = (e) => {
    if (readOnly) return
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  return (
    <div className="user-form">
      <div className="user-form__grid">
        <FormField
          label="Unit Code"
          name="UnitCode"
          value={formData.UnitCode}
          onChange={handleChange}
          disabled
        />
        <FormField
          label="Unit Name"
          name="UnitName"
          value={formData.UnitName}
          onChange={handleChange}
          error={errors.UnitName}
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

/** Client-side validation before SaveUpdateTSC_IMUnitAsync */
export function validateUnitForm(formData) {
  const errors = {}
  const name = formData.UnitName?.trim() || ''

  if (!name) {
    errors.UnitName = 'Unit Name is required'
  } else if (name.length < 2) {
    errors.UnitName = 'Minimum 2 characters'
  } else if (name.length > 100) {
    errors.UnitName = 'Maximum 100 characters'
  }

  return errors
}
