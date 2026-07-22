import FormField from '../../components/common/FormField'

/**
 * Department form fields — shared between Add, Edit, and read-only View.
 * Audit fields are hidden; departmentService injects them on save/delete.
 */
export function DepartmentFormFields({
  formData,
  errors,
  onChange,
  readOnly = false,
}) {
  const handleChange = (e) => {
    if (readOnly) return
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  return (
    <div className="user-form">
      <div className="user-form__grid">
        <FormField
          label="Department Code"
          name="DeptCode"
          value={formData.DeptCode}
          onChange={handleChange}
          disabled
        />
        <FormField
          label="Department Name"
          name="DeptName"
          value={formData.DeptName}
          onChange={handleChange}
          error={errors.DeptName}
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

/** Client-side validation before SaveUpdatetST_DeptAsync */
export function validateDepartmentForm(formData) {
  const errors = {}
  const name = formData.DeptName?.trim() || ''

  if (!name) {
    errors.DeptName = 'Department Name is required'
  } else if (name.length < 2) {
    errors.DeptName = 'Minimum 2 characters'
  } else if (name.length > 100) {
    errors.DeptName = 'Maximum 100 characters'
  }

  return errors
}
