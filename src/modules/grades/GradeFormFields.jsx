import FormField from '../../components/common/FormField'

/**
 * Grade form fields — shared between Add, Edit, and read-only View.
 * Audit fields are hidden; gradeService injects them on save/delete.
 */
export function GradeFormFields({ formData, errors, onChange, readOnly = false }) {
  const handleChange = (e) => {
    if (readOnly) return
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  return (
    <div className="user-form">
      <div className="user-form__grid">
        <FormField
          label="Grade Code"
          name="GradeCode"
          value={formData.GradeCode}
          onChange={handleChange}
          disabled
        />
        <FormField
          label="Grade Name"
          name="GradeName"
          value={formData.GradeName}
          onChange={handleChange}
          error={errors.GradeName}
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

/** Client-side validation before SaveUpdatetSTI_IMGradesAsync */
export function validateGradeForm(formData) {
  const errors = {}
  const name = formData.GradeName?.trim() || ''

  if (!name) {
    errors.GradeName = 'Grade Name is required'
  } else if (name.length < 2) {
    errors.GradeName = 'Minimum 2 characters'
  } else if (name.length > 100) {
    errors.GradeName = 'Maximum 100 characters'
  }

  return errors
}
