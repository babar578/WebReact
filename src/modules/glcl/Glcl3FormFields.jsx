import FormField from '../../components/common/FormField'
import { GLCL3_TYPES } from '../../models/Glcl3Model'
import { buildGlcl3Abbr, padTwoDigits } from './glclAbbrUtils'

export function Glcl3FormFields({
  formData,
  errors,
  onChange,
  isEdit = false,
  glcl1Options = [],
  glcl2Options = [],
  lockParents = false,
}) {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  const filteredL2 = glcl2Options.filter(
    (o) => !formData.GLCL1Code || Number(o.GLCL1Code) === Number(formData.GLCL1Code)
  )

  const handleL1Change = (e) => {
    const code = Number(e.target.value)
    const parent = glcl1Options.find((o) => Number(o.GLCL1Code) === code)
    onChange({
      GLCL1Code: code,
      GLCL2Code: 0,
      GLCL2Abbr: '',
      GLCL2Name: '',
      GLCL2NameXX: '',
      GLCL3Abbr: '',
      GLCL1Type: parent?.GLCL1Type || '',
      GLCL1NameXX: parent ? `${parent.GLCL1Abbr} [${parent.GLCL1Name}]` : '',
    })
  }

  const handleL2Change = (e) => {
    const code = Number(e.target.value)
    const parent = glcl2Options.find((o) => Number(o.GLCL2Code) === code)
    if (!parent) {
      onChange({ GLCL2Code: code, GLCL2Name: '', GLCL2Abbr: '', GLCL2NameXX: '', GLCL3Abbr: '' })
      return
    }
    const suffix = formData.AbbrSuffix || ''
    const updates = {
      GLCL2Code: code,
      GLCL2Name: parent.GLCL2Name,
      GLCL2Abbr: parent.GLCL2Abbr,
      GLCL2NameXX: `${parent.GLCL2Abbr} [${parent.GLCL2Name}]`,
      GLCL3Abbr: buildGlcl3Abbr(parent.GLCL2Abbr, suffix),
    }
    if (!formData.GLCL1Code) {
      updates.GLCL1Code = parent.GLCL1Code
      updates.GLCL1Type = parent.GLCL1Type
      updates.GLCL1NameXX = parent.GLCL1NameXX || `${parent.GLCL1Abbr} [${parent.GLCL1Name}]`
    }
    onChange(updates)
  }

  const handleAbbrSuffixChange = (e) => {
    const suffix = padTwoDigits(e.target.value)
    onChange({
      AbbrSuffix: suffix,
      GLCL3Abbr: buildGlcl3Abbr(formData.GLCL2Abbr, suffix),
    })
  }

  return (
    <div className="user-form">
      <div className="user-form__grid">
        <FormField
          label="Level 1 Account"
          name="GLCL1Code"
          as="select"
          value={formData.GLCL1Code || ''}
          onChange={handleL1Change}
          error={errors.GLCL1Code}
          required
          disabled={lockParents}
        >
          <option value="">Select Level 1...</option>
          {glcl1Options.map((opt) => (
            <option key={opt.GLCL1Code} value={opt.GLCL1Code}>
              {opt.GLCL1Abbr} — {opt.GLCL1Name}
            </option>
          ))}
        </FormField>
        <FormField
          label="Level 2 Account"
          name="GLCL2Code"
          as="select"
          value={formData.GLCL2Code || ''}
          onChange={handleL2Change}
          error={errors.GLCL2Code}
          required
          disabled={lockParents || !formData.GLCL1Code}
        >
          <option value="">Select Level 2...</option>
          {filteredL2.map((opt) => (
            <option key={opt.GLCL2Code} value={opt.GLCL2Code}>
              {opt.GLCL2Abbr} — {opt.GLCL2Name}
            </option>
          ))}
        </FormField>
        {formData.GLCL2Abbr && (
          <FormField label="Level 2 Abbreviation" name="GLCL2Abbr" value={formData.GLCL2Abbr} onChange={handleChange} disabled />
        )}
        {formData.GLCL2Name && (
          <FormField label="Level 2 Name" name="GLCL2Name" value={formData.GLCL2Name} onChange={handleChange} disabled />
        )}
        {isEdit && (
          <FormField label="Level 3 Code" name="GLCL3Code" value={formData.GLCL3Code} onChange={handleChange} disabled />
        )}
        <FormField
          label="Account Name"
          name="GLCL3Name"
          value={formData.GLCL3Name}
          onChange={handleChange}
          error={errors.GLCL3Name}
          required
        />
        <FormField label="Account Type" name="GLCL3Type" as="select" value={formData.GLCL3Type} onChange={handleChange} error={errors.GLCL3Type} required>
          {GLCL3_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </FormField>
        <FormField
          label="Suffix (2 digits)"
          name="AbbrSuffix"
          value={formData.AbbrSuffix}
          onChange={handleAbbrSuffixChange}
          error={errors.GLCL3Abbr}
          required
          placeholder="e.g. 01"
          maxLength={2}
          disabled={!formData.GLCL2Code}
        />
        <FormField label="Full Abbreviation" name="GLCL3Abbr" value={formData.GLCL3Abbr} onChange={handleChange} disabled />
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

export function validateGlcl3Form(formData) {
  const errors = {}
  if (!formData.GLCL1Code) errors.GLCL1Code = 'Level 1 Account is required'
  if (!formData.GLCL2Code) errors.GLCL2Code = 'Level 2 Account is required'
  if (!formData.GLCL3Name?.trim()) errors.GLCL3Name = 'Account Name is required'
  if (!formData.GLCL3Type) errors.GLCL3Type = 'Account Type is required'
  if (!formData.GLCL3Abbr?.trim()) {
    errors.GLCL3Abbr = 'Abbreviation is required'
  } else if (!/^\d{2}-\d{2}-\d{2}$/.test(formData.GLCL3Abbr)) {
    errors.GLCL3Abbr = 'Abbreviation must be in format 01-01-01'
  }
  return errors
}
