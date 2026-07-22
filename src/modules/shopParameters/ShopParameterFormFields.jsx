import FormField from '../../components/common/FormField'

/**
 * Shop Parameter form fields — shared between Add and Edit modes.
 *
 * prmType routing:
 *   PrmType is hidden and never editable — assigned from route config in ShopParameterForm.
 *   Audit fields (uName, machID, eTime, …) are not rendered; service injects on save.
 */
export function ShopParameterFormFields({ formData, errors, onChange }) {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  return (
    <div className="user-form">
      <div className="user-form__grid">
        <FormField
          label="Parameter Code"
          name="PrmCode"
          value={formData.PrmCode}
          onChange={handleChange}
          disabled
        />
        <FormField
          label="Parameter Name"
          name="PrmName"
          value={formData.PrmName}
          onChange={handleChange}
          error={errors.PrmName}
          required
          placeholder="Enter parameter name"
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

/** Client-side validation before SaveUpdatetST_PrmsAsync */
export function validateShopParameterForm(formData) {
  const errors = {}
  const name = formData.PrmName?.trim() ?? ''

  if (!name) {
    errors.PrmName = 'Parameter Name is required'
  } else if (name.length < 2) {
    errors.PrmName = 'Parameter Name must be at least 2 characters'
  } else if (name.length > 20) {
    errors.PrmName = 'Parameter Name must be at most 20 characters'
  }

  return errors
}
