import FormField from '../../components/common/FormField'
import { buildGlcl2Abbr, padTwoDigits } from './glclAbbrUtils'

export function Glcl2FormFields({
  formData,
  errors,
  onChange,
  isEdit = false,
  glcl1Options = [],
  lockParents = false,
}) {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  const handleParentChange = (e) => {
    const code = Number(e.target.value)
    const parent = glcl1Options.find((o) => Number(o.GLCL1Code) === code)
    if (!parent) {
      onChange({
        GLCL1Code: code,
        GLCL1Name: '',
        GLCL1Type: '',
        GLCL1Abbr: '',
        GLCL1NameXX: '',
        GLCL2Abbr: '',
      })
      return
    }
    const suffix = formData.AbbrSuffix || ''
    onChange({
      GLCL1Code: code,
      GLCL1Name: parent.GLCL1Name,
      GLCL1Type: parent.GLCL1Type,
      GLCL1Abbr: parent.GLCL1Abbr,
      GLCL1NameXX: `${parent.GLCL1Abbr} [${parent.GLCL1Name}]`,
      GLCL2Abbr: buildGlcl2Abbr(parent.GLCL1Abbr, suffix),
    })
  }

  const handleAbbrSuffixChange = (e) => {
    const suffix = padTwoDigits(e.target.value)
    onChange({
      AbbrSuffix: suffix,
      GLCL2Abbr: buildGlcl2Abbr(formData.GLCL1Abbr, suffix),
    })
  }

  const selectedParent = glcl1Options.find((o) => Number(o.GLCL1Code) === Number(formData.GLCL1Code))

  return (
    <div className="user-form">
      <div className="user-form__grid">
        <FormField
          label="Level 1 Account"
          name="GLCL1Code"
          as="select"
          value={formData.GLCL1Code || ''}
          onChange={handleParentChange}
          error={errors.GLCL1Code}
          required
          disabled={lockParents}
        >
          <option value="">Select Level 1...</option>
          {glcl1Options.map((opt) => (
            <option key={opt.GLCL1Code} value={opt.GLCL1Code}>
              {opt.GLCL1Abbr} — {opt.GLCL1Name} ({opt.GLCL1Type})
            </option>
          ))}
        </FormField>
        {selectedParent && (
          <>
            <FormField label="Level 1 Abbreviation" name="GLCL1Abbr" value={formData.GLCL1Abbr} onChange={handleChange} disabled />
            <FormField label="Level 1 Name" name="GLCL1Name" value={formData.GLCL1Name} onChange={handleChange} disabled />
            <FormField label="Level 1 Type" name="GLCL1Type" value={formData.GLCL1Type} onChange={handleChange} disabled />
          </>
        )}
        {isEdit && (
          <FormField label="Level 2 Code" name="GLCL2Code" value={formData.GLCL2Code} onChange={handleChange} disabled />
        )}
        <FormField
          label="Account Name"
          name="GLCL2Name"
          value={formData.GLCL2Name}
          onChange={handleChange}
          error={errors.GLCL2Name}
          required
        />
        <FormField
          label="Suffix (2 digits)"
          name="AbbrSuffix"
          value={formData.AbbrSuffix}
          onChange={handleAbbrSuffixChange}
          error={errors.GLCL2Abbr}
          required
          placeholder="e.g. 01"
          maxLength={2}
          disabled={!formData.GLCL1Code}
        />
        <FormField label="Full Abbreviation" name="GLCL2Abbr" value={formData.GLCL2Abbr} onChange={handleChange} disabled />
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

export function validateGlcl2Form(formData) {
  const errors = {}
  if (!formData.GLCL1Code) errors.GLCL1Code = 'Level 1 Account is required'
  if (!formData.GLCL2Name?.trim()) errors.GLCL2Name = 'Account Name is required'
  if (!formData.GLCL2Abbr?.trim()) {
    errors.GLCL2Abbr = 'Abbreviation is required'
  } else if (!/^\d{2}-\d{2}$/.test(formData.GLCL2Abbr)) {
    errors.GLCL2Abbr = 'Abbreviation must be in format 01-01'
  }
  return errors
}
