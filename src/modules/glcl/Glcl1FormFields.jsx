import FormField from '../../components/common/FormField'
import { GLCL1_TYPES } from '../../models/Glcl1Model'
import { buildGlcl1Abbr, padTwoDigits } from './glclAbbrUtils'

export function Glcl1FormFields({ formData, errors, onChange, isEdit = false }) {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  const handleAbbrSuffixChange = (e) => {
    const suffix = padTwoDigits(e.target.value)
    onChange({ AbbrSuffix: suffix, GLCL1Abbr: buildGlcl1Abbr(suffix) })
  }

  return (
    <div className="user-form">
      <div className="user-form__grid">
        {isEdit && (
          <FormField
            label="Level 1 Code"
            name="GLCL1Code"
            value={formData.GLCL1Code}
            onChange={handleChange}
            disabled
          />
        )}
        <FormField
          label="Account Name"
          name="GLCL1Name"
          value={formData.GLCL1Name}
          onChange={handleChange}
          error={errors.GLCL1Name}
          required
        />
        <FormField label="Account Type" name="GLCL1Type" as="select" value={formData.GLCL1Type} onChange={handleChange} error={errors.GLCL1Type} required>
          {GLCL1_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </FormField>
        <FormField
          label="Abbreviation (2 digits)"
          name="AbbrSuffix"
          value={formData.AbbrSuffix}
          onChange={handleAbbrSuffixChange}
          error={errors.GLCL1Abbr}
          required
          placeholder="e.g. 01"
          maxLength={2}
        />
        <FormField
          label="Full Abbreviation"
          name="GLCL1Abbr"
          value={formData.GLCL1Abbr}
          onChange={handleChange}
          disabled
        />
      </div>
      <div className="user-form__checkboxes">
        <label className="checkbox-field">
          <input type="checkbox" name="IsActive" checked={formData.IsActive} onChange={handleChange} />
          Is Active
        </label>
        <label className="checkbox-field">
          <input type="checkbox" name="IsLocked" checked={formData.IsLocked} onChange={handleChange} />
          Is Locked
        </label>
      </div>
    </div>
  )
}

export function validateGlcl1Form(formData) {
  const errors = {}
  if (!formData.GLCL1Name?.trim()) errors.GLCL1Name = 'Account Name is required'
  if (!formData.GLCL1Type) errors.GLCL1Type = 'Account Type is required'
  if (!formData.GLCL1Abbr?.trim()) {
    errors.GLCL1Abbr = 'Abbreviation is required (2 numeric digits)'
  } else if (!/^\d{2}$/.test(formData.GLCL1Abbr)) {
    errors.GLCL1Abbr = 'Abbreviation must be exactly 2 numeric digits'
  }
  return errors
}
