import FormField from '../../components/common/FormField'
import GlAccountSelect from '../../components/common/GlAccountSelect'
import { GL_ACCOUNT_FIELD_PAIRS } from '../../models/GroupModel'

const PURCHASE_FIELDS = GL_ACCOUNT_FIELD_PAIRS.slice(0, 5)
const SALES_FIELDS = GL_ACCOUNT_FIELD_PAIRS.slice(5, 10)
const INVENTORY_FIELDS = GL_ACCOUNT_FIELD_PAIRS.slice(10)

/**
 * Group form fields — shared between Add, Edit, and read-only View.
 *
 * Layout:
 *   1. Basic Information
 *   2. Purchase GL Accounts
 *   3. Sales GL Accounts
 *   4. Inventory GL Accounts
 *
 * GL dropdowns use GlAccountSelect + glAccountLookupService options.
 * Audit fields are hidden; groupService injects them on save/delete.
 */
export function GroupFormFields({
  formData,
  errors,
  onChange,
  readOnly = false,
  glAccountOptions = [],
  glAccountsLoading = false,
}) {
  const handleChange = (e) => {
    if (readOnly) return
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  const handleGlSelect = (codeField, nameField, { code, name }) => {
    if (readOnly) return
    onChange({
      [codeField]: code,
      [nameField]: name,
    })
  }

  const renderGlSection = (title, fields) => (
    <section className="form-section">
      <h3 className="form-section__title">{title}</h3>
      <div className="user-form__grid">
        {fields.map(({ code, name, label }) => (
          <GlAccountSelect
            key={code}
            label={label}
            name={code}
            value={formData[code] || ''}
            displayName={formData[name]}
            options={glAccountOptions}
            loading={glAccountsLoading}
            readOnly={readOnly}
            error={errors[code]}
            onSelect={(selection) => handleGlSelect(code, name, selection)}
          />
        ))}
      </div>
    </section>
  )

  return (
    <div className="user-form">
      <section className="form-section">
        <h3 className="form-section__title">Basic Information</h3>
        <div className="user-form__grid">
          <FormField
            label="Group Code"
            name="GroupCode"
            value={formData.GroupCode}
            onChange={handleChange}
            disabled
          />
          <FormField
            label="Group Name"
            name="GroupName"
            value={formData.GroupName}
            onChange={handleChange}
            error={errors.GroupName}
            required
            disabled={readOnly}
            placeholder="Enter group name"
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
      </section>

      {renderGlSection('Purchase Accounts', PURCHASE_FIELDS)}
      {renderGlSection('Sales Accounts', SALES_FIELDS)}
      {renderGlSection('Inventory Accounts', INVENTORY_FIELDS)}
    </div>
  )
}

/** Client-side validation before SaveUpdatetSC_IMGroupAsync */
export function validateGroupForm(formData) {
  const errors = {}
  const name = formData.GroupName?.trim() || ''

  if (!name) {
    errors.GroupName = 'Group Name is required'
  }

  return errors
}
