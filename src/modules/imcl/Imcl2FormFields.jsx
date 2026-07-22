import FormField from '../../components/common/FormField'
import { formatImcl1OptionLabel } from './imclAbbrUtils'

/**
 * IMCL2 form fields — Level 2 with IMCL1 parent dropdown.
 * IMCL2Name is a direct text input (same pattern as IMCL1).
 */
export function Imcl2FormFields({
  formData,
  errors,
  onChange,
  readOnly = false,
  isEdit = false,
  imcl1Options = [],
  lockParents = false,
}) {
  const handleChange = (e) => {
    if (readOnly) return
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  const handleParentChange = (e) => {
    if (readOnly) return
    const code = Number(e.target.value)
    const parent = imcl1Options.find((o) => Number(o.IMCL1Code ?? o.code) === code)
    if (!parent) {
      onChange({
        IMCL1Code: code,
        IMCL1Name: '',
        IMCL1NameXX: '',
      })
      return
    }
    onChange({
      IMCL1Code: parent.IMCL1Code ?? parent.code,
      IMCL1Name: parent.IMCL1Name || parent.name || '',
      IMCL1NameXX: formatImcl1OptionLabel(parent),
    })
  }

  return (
    <div className="user-form">
      <div className="user-form__grid">
        <FormField
          label="IMCL1 (Level 1)"
          name="IMCL1Code"
          as="select"
          value={formData.IMCL1Code || ''}
          onChange={handleParentChange}
          error={errors.IMCL1Code}
          required
          disabled={readOnly || lockParents}
        >
          <option value="">Select Level 1...</option>
          {imcl1Options.map((opt) => {
            const code = opt.IMCL1Code ?? opt.code
            const label = opt.IMCL1NameXX || opt.label || formatImcl1OptionLabel(opt)
            return (
              <option key={code} value={code}>
                {label}
              </option>
            )
          })}
        </FormField>
        {isEdit && (
          <FormField label="IMCL2 Code" name="IMCL2Code" value={formData.IMCL2Code} onChange={handleChange} disabled />
        )}
        <FormField
          label="IMCL2 Name"
          name="IMCL2Name"
          value={formData.IMCL2Name}
          onChange={handleChange}
          error={errors.IMCL2Name}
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

export function validateImcl2Form(formData) {
  const errors = {}
  if (!Number(formData.IMCL1Code)) errors.IMCL1Code = 'Parent IMCL1 is required'
  if (!formData.IMCL2Name?.trim()) {
    errors.IMCL2Name = 'IMCL2 Name is required'
  }
  return errors
}
