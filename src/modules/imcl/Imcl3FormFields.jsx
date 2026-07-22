import FormField from '../../components/common/FormField'
import SetupLookupSelect from '../../components/common/SetupLookupSelect'
import { formatImcl1OptionLabel } from './imclAbbrUtils'

/**
 * IMCL3 form fields — cascading IMCL1 → IMCL2, Group lookup, direct IMCL3 Name input.
 */
export function Imcl3FormFields({
  formData,
  errors,
  onChange,
  readOnly = false,
  isEdit = false,
  imcl1Options = [],
  imcl2Options = [],
  groupOptions = [],
  groupsLoading = false,
  lockParents = false,
}) {
  const handleChange = (e) => {
    if (readOnly) return
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  const filteredL2 = imcl2Options.filter(
    (o) => !formData.IMCL1Code || Number(o.IMCL1Code ?? o.imcl1Code) === Number(formData.IMCL1Code)
  )

  const handleL1Change = (e) => {
    if (readOnly) return
    const code = Number(e.target.value)
    const parent = imcl1Options.find((o) => Number(o.IMCL1Code ?? o.code) === code)
    onChange({
      IMCL1Code: code,
      IMCL1Name: parent?.IMCL1Name || parent?.name || '',
      IMCL1NameXX: parent ? formatImcl1OptionLabel(parent) : '',
      IMCL2Code: 0,
      IMCL2Name: '',
      IMCL2NameXX: '',
    })
  }

  const handleL2Change = (e) => {
    if (readOnly) return
    const code = Number(e.target.value)
    const parent = imcl2Options.find((o) => Number(o.IMCL2Code ?? o.code) === code)
    if (!parent) {
      onChange({ IMCL2Code: code, IMCL2Name: '', IMCL2NameXX: '' })
      return
    }
    const imcl2Name = parent.IMCL2Name || parent.imcl2Name || parent.name || ''
    const updates = {
      IMCL2Code: code,
      IMCL2Name: imcl2Name,
      IMCL2NameXX: imcl2Name,
    }
    if (!formData.IMCL1Code && parent.IMCL1Code) {
      const l1 = imcl1Options.find((o) => Number(o.IMCL1Code ?? o.code) === Number(parent.IMCL1Code))
      updates.IMCL1Code = parent.IMCL1Code
      updates.IMCL1Name = l1?.IMCL1Name || l1?.name || ''
      updates.IMCL1NameXX = l1 ? formatImcl1OptionLabel(l1) : ''
    }
    onChange(updates)
  }

  const handleGroupSelect = ({ code, name }) => {
    if (readOnly) return
    onChange({ GroupCode: code, GroupName: name })
  }

  return (
    <div className="user-form">
      <div className="user-form__grid">
        <FormField
          label="IMCL1 (Level 1)"
          name="IMCL1Code"
          as="select"
          value={formData.IMCL1Code || ''}
          onChange={handleL1Change}
          error={errors.IMCL1Code}
          required
          disabled={readOnly || lockParents}
        >
          <option value="">Select Level 1...</option>
          {imcl1Options.map((opt) => {
            const code = opt.IMCL1Code ?? opt.code
            return (
              <option key={code} value={code}>
                {opt.IMCL1NameXX || opt.label || formatImcl1OptionLabel(opt)}
              </option>
            )
          })}
        </FormField>
        <FormField
          label="IMCL2 (Level 2)"
          name="IMCL2Code"
          as="select"
          value={formData.IMCL2Code || ''}
          onChange={handleL2Change}
          error={errors.IMCL2Code}
          required
          disabled={readOnly || lockParents || !formData.IMCL1Code}
        >
          <option value="">Select Level 2...</option>
          {filteredL2.map((opt) => {
            const code = opt.IMCL2Code ?? opt.code
            const label = opt.IMCL2Name || opt.imcl2Name || opt.label || String(code)
            return (
              <option key={code} value={code}>
                {label}
              </option>
            )
          })}
        </FormField>
        {isEdit && (
          <FormField label="IMCL3 Code" name="IMCL3Code" value={formData.IMCL3Code} onChange={handleChange} disabled />
        )}
        <FormField
          label="IMCL3 Name"
          name="IMCL3Name"
          value={formData.IMCL3Name}
          onChange={handleChange}
          error={errors.IMCL3Name}
          required
          disabled={readOnly}
        />
        <SetupLookupSelect
          label="Group"
          name="GroupCode"
          value={formData.GroupCode || ''}
          displayName={formData.GroupName}
          options={groupOptions}
          loading={groupsLoading}
          readOnly={readOnly}
          error={errors.GroupCode}
          required
          placeholder="Select group..."
          onSelect={handleGroupSelect}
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

export function validateImcl3Form(formData) {
  const errors = {}
  if (!Number(formData.IMCL1Code)) errors.IMCL1Code = 'Parent IMCL1 is required'
  if (!Number(formData.IMCL2Code)) errors.IMCL2Code = 'Parent IMCL2 is required'
  if (!Number(formData.GroupCode)) errors.GroupCode = 'Group is required'
  if (!formData.IMCL3Name?.trim()) {
    errors.IMCL3Name = 'IMCL3 Name is required'
  }
  return errors
}
