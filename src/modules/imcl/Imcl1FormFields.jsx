import FormField from '../../components/common/FormField'

/**
 * IMCL1 form fields — Item Classification Level 1.
 * Single name string input; audit fields hidden (imcl1Service injects on save).
 */
export function Imcl1FormFields({ formData, errors, onChange, readOnly = false, isEdit = false }) {
  const handleChange = (e) => {
    if (readOnly) return
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  return (
    <div className="user-form">
      <div className="user-form__grid">
        {isEdit && (
          <FormField
            label="IMCL1 Code"
            name="IMCL1Code"
            value={formData.IMCL1Code}
            onChange={handleChange}
            disabled
          />
        )}
        <FormField
          label="IMCL1 Name"
          name="IMCL1Name"
          value={formData.IMCL1Name}
          onChange={handleChange}
          error={errors.IMCL1Name}
          required
          disabled={readOnly}
        />
      </div>

      <div className="user-form__checkboxes">
        <label className="checkbox-field">
          <input type="checkbox" name="IsActive" checked={formData.IsActive} onChange={handleChange} disabled={readOnly} />
          Is Active
        </label>
        <label className="checkbox-field">
          <input type="checkbox" name="IsLocked" checked={formData.IsLocked} onChange={handleChange} disabled={readOnly} />
          Is Locked
        </label>
      </div>
    </div>
  )
}

export function validateImcl1Form(formData) {
  const errors = {}
  if (!formData.IMCL1Name?.trim()) {
    errors.IMCL1Name = 'IMCL1 Name is required'
  }
  return errors
}
