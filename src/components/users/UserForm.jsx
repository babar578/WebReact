import FormField from '../common/FormField'

/**
 * User form fields — shared between Create and Edit pages.
 * Field names match Mdl_tSC_U (bmSmartX.MODELS.MdlSecuritys) for direct API mapping.
 */
export default function UserForm({ formData, errors, onChange, isEdit = false }) {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  return (
    <div className="user-form">
      <div className="user-form__grid">
        <FormField
          label="Username"
          name="UName"
          value={formData.UName}
          onChange={handleChange}
          error={errors.UName}
          required
          disabled={isEdit}
          placeholder="Max 20 characters"
        />
        <FormField
          label={isEdit ? 'Password (leave blank to keep current)' : 'Password'}
          name="UPwd"
          type="password"
          value={formData.UPwd}
          onChange={handleChange}
          error={errors.UPwd}
          required={!isEdit}
        />
        <FormField
          label="Full Name"
          name="UFName"
          value={formData.UFName}
          onChange={handleChange}
          error={errors.UFName}
          required
        />
        <FormField
          label="Designation"
          name="UDesignation"
          value={formData.UDesignation}
          onChange={handleChange}
          error={errors.UDesignation}
          required
        />
        <FormField
          label="Title"
          name="UTitle"
          value={formData.UTitle}
          onChange={handleChange}
          error={errors.UTitle}
          required
          as="select"
        >
          <option value="Mr">Mr</option>
          <option value="Mrs">Mrs</option>
          <option value="Ms">Ms</option>
          <option value="Dr">Dr</option>
        </FormField>
        <FormField
          label="Gender"
          name="UGender"
          value={formData.UGender}
          onChange={handleChange}
          error={errors.UGender}
          required
          as="select"
        >
          <option value="M">Male</option>
          <option value="F">Female</option>
          <option value="O">Other</option>
        </FormField>
        <FormField
          label="Email"
          name="UEmail"
          type="email"
          value={formData.UEmail}
          onChange={handleChange}
          error={errors.UEmail}
          required
        />
        <FormField
          label="User Type Code"
          name="UTypeCode"
          type="number"
          value={formData.UTypeCode}
          onChange={handleChange}
          error={errors.UTypeCode}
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
          Active
        </label>
        <label className="checkbox-field">
          <input
            type="checkbox"
            name="IsSA"
            checked={formData.IsSA}
            onChange={handleChange}
          />
          Super Admin
        </label>
        <label className="checkbox-field">
          <input
            type="checkbox"
            name="IsFetchMS"
            checked={formData.IsFetchMS}
            onChange={handleChange}
          />
          Fetch MS
        </label>
        <label className="checkbox-field">
          <input
            type="checkbox"
            name="IsLocked"
            checked={formData.IsLocked}
            onChange={handleChange}
          />
          Locked
        </label>
      </div>
    </div>
  )
}

/** Client-side validation mirroring Mdl_tSC_UValidator rules */
export function validateUserForm(formData, isEdit = false) {
  const errors = {}

  if (!formData.UName?.trim()) errors.UName = 'Username is required'
  else if (formData.UName.length > 20) errors.UName = 'Max 20 characters'

  if (!isEdit && !formData.UPwd?.trim()) errors.UPwd = 'Password is required'
  if (formData.UPwd && formData.UPwd.length > 200) errors.UPwd = 'Max 200 characters'

  if (!formData.UFName?.trim()) errors.UFName = 'Full name is required'
  if (!formData.UDesignation?.trim()) errors.UDesignation = 'Designation is required'
  if (!formData.UGender?.trim()) errors.UGender = 'Gender is required'
  if (!formData.UTitle?.trim()) errors.UTitle = 'Title is required'

  if (!formData.UEmail?.trim()) errors.UEmail = 'Email is required'
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.UEmail)) {
    errors.UEmail = 'Invalid email address'
  }

  if (!formData.UTypeCode && formData.UTypeCode !== 0) {
    errors.UTypeCode = 'Type code is required'
  }

  return errors
}
