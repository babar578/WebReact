import FormField from '../../components/common/FormField'
import SetupLookupSelect from '../../components/common/SetupLookupSelect'
import { formatImcl1OptionLabel } from './imclAbbrUtils'

function ensureImcl1Option(options, code, name) {
  const numCode = Number(code) || 0
  if (!numCode) return options
  if (options.some((o) => Number(o.IMCL1Code ?? o.code) === numCode)) return options
  return [{ IMCL1Code: numCode, IMCL1Name: name || String(numCode) }, ...options]
}

function ensureImcl2Option(options, code, name, imcl1Code) {
  const numCode = Number(code) || 0
  if (!numCode) return options
  if (options.some((o) => Number(o.IMCL2Code ?? o.code) === numCode)) return options
  return [{ IMCL2Code: numCode, IMCL2Name: name || String(numCode), IMCL1Code: imcl1Code || 0 }, ...options]
}

function ensureImcl3Option(options, code, name, imcl2Code, imcl1Code) {
  const numCode = Number(code) || 0
  if (!numCode) return options
  if (options.some((o) => Number(o.IMCL3Code ?? o.code) === numCode)) return options
  return [{
    IMCL3Code: numCode,
    IMCL3Name: name || String(numCode),
    IMCL2Code: imcl2Code || 0,
    IMCL1Code: imcl1Code || 0,
  }, ...options]
}

function resolveImcl1Label(formData, options) {
  if (formData.IMCL1Name) return formatImcl1OptionLabel(formData)
  const match = options.find((o) => Number(o.IMCL1Code ?? o.code) === Number(formData.IMCL1Code))
  if (match) return formatImcl1OptionLabel(match)
  return formData.IMCL1Code ? String(formData.IMCL1Code) : '—'
}

function resolveImcl2Label(formData, options) {
  if (formData.IMCL2Name) return formData.IMCL2Name
  const match = options.find((o) => Number(o.IMCL2Code ?? o.code) === Number(formData.IMCL2Code))
  return match?.IMCL2Name || match?.imcl2Name || (formData.IMCL2Code ? String(formData.IMCL2Code) : '—')
}

function resolveImcl3Label(formData, options) {
  if (formData.IMCL3Name) return formData.IMCL3Name
  const match = options.find((o) => Number(o.IMCL3Code ?? o.code) === Number(formData.IMCL3Code))
  return match?.IMCL3Name || match?.imcl3Name || (formData.IMCL3Code ? String(formData.IMCL3Code) : '—')
}

/**
 * IMCL4 form fields — Items with cascading IMCL1 → IMCL2 → IMCL3 and setup lookups.
 *
 * Lookups (SetupLookupSelect + *LookupService):
 *   Group, Unit, Type, Sales Tax, Purchase Tax, Store Code (Shop)
 *
 * Cascading: changing IMCL1 refreshes IMCL2 and clears IMCL3;
 *            changing IMCL2 refreshes IMCL3 options.
 */
export function Imcl4FormFields({
  formData,
  errors,
  onChange,
  readOnly = false,
  isEdit = false,
  imcl1Options = [],
  imcl2Options = [],
  imcl3Options = [],
  groupOptions = [],
  groupsLoading = false,
  unitOptions = [],
  unitsLoading = false,
  typeOptions = [],
  typesLoading = false,
  storeOptions = [],
  storesLoading = false,
  taxOptions = [],
  taxesLoading = false,
  lockParents = false,
}) {
  const handleChange = (e) => {
    if (readOnly) return
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  const handlePatch = (patch) => {
    if (readOnly) return
    onChange(patch)
  }

  const filteredL2 = imcl2Options.filter(
    (o) => !formData.IMCL1Code || Number(o.IMCL1Code ?? o.imcl1Code) === Number(formData.IMCL1Code)
  )
  const filteredL3 = imcl3Options.filter((o) => {
    if (formData.IMCL1Code && Number(o.IMCL1Code ?? o.imcl1Code) !== Number(formData.IMCL1Code)) return false
    if (formData.IMCL2Code && Number(o.IMCL2Code ?? o.imcl2Code) !== Number(formData.IMCL2Code)) return false
    return true
  })

  const l1Options = ensureImcl1Option(imcl1Options, formData.IMCL1Code, formData.IMCL1Name)
  const l2Options = ensureImcl2Option(
    filteredL2,
    formData.IMCL2Code,
    formData.IMCL2Name,
    formData.IMCL1Code
  )
  const l3Options = ensureImcl3Option(
    filteredL3,
    formData.IMCL3Code,
    formData.IMCL3Name,
    formData.IMCL2Code,
    formData.IMCL1Code
  )

  const handleL1Change = (e) => {
    if (readOnly) return
    const code = Number(e.target.value)
    const parent = imcl1Options.find((o) => Number(o.IMCL1Code ?? o.code) === code)
    onChange({
      IMCL1Code: code,
      IMCL1Name: parent?.IMCL1Name || parent?.name || '',
      IMCL2Code: 0,
      IMCL2Name: '',
      IMCL3Code: 0,
      IMCL3Name: '',
    })
  }

  const handleL2Change = (e) => {
    if (readOnly) return
    const code = Number(e.target.value)
    const parent = imcl2Options.find((o) => Number(o.IMCL2Code ?? o.code) === code)
    const updates = {
      IMCL2Code: code,
      IMCL2Name: parent?.IMCL2Name || parent?.imcl2Name || parent?.name || '',
      IMCL3Code: 0,
      IMCL3Name: '',
    }
    if (!formData.IMCL1Code && parent?.IMCL1Code) {
      const l1 = imcl1Options.find((o) => Number(o.IMCL1Code ?? o.code) === Number(parent.IMCL1Code))
      updates.IMCL1Code = parent.IMCL1Code
      updates.IMCL1Name = l1?.IMCL1Name || l1?.name || ''
    }
    onChange(updates)
  }

  const handleL3Change = (e) => {
    if (readOnly) return
    const code = Number(e.target.value)
    const parent = imcl3Options.find((o) => Number(o.IMCL3Code ?? o.code) === code)
    const updates = {
      IMCL3Code: code,
      IMCL3Name: parent?.IMCL3Name || parent?.imcl3Name || parent?.name || '',
    }
    if (!formData.IMCL2Code && parent?.IMCL2Code) {
      updates.IMCL2Code = parent.IMCL2Code
      const l2 = imcl2Options.find((o) => Number(o.IMCL2Code ?? o.code) === Number(parent.IMCL2Code))
      updates.IMCL2Name = l2?.IMCL2Name || l2?.imcl2Name || ''
    }
    if (!formData.IMCL1Code && parent?.IMCL1Code) {
      updates.IMCL1Code = parent.IMCL1Code
      const l1 = imcl1Options.find((o) => Number(o.IMCL1Code ?? o.code) === Number(parent.IMCL1Code))
      updates.IMCL1Name = l1?.IMCL1Name || l1?.name || ''
    }
    onChange(updates)
  }

  return (
    <div className="user-form">
      <section className="form-section">
        <h3 className="form-section__title">Classification Hierarchy</h3>
        <div className="user-form__grid">
          {lockParents ? (
            <>
              <FormField
                label="IMCL1 (Level 1)"
                name="IMCL1Display"
                value={resolveImcl1Label(formData, imcl1Options)}
                onChange={() => {}}
                disabled
              />
              <FormField
                label="IMCL2 (Level 2)"
                name="IMCL2Display"
                value={resolveImcl2Label(formData, imcl2Options)}
                onChange={() => {}}
                disabled
              />
              <FormField
                label="IMCL3 (Level 3)"
                name="IMCL3Display"
                value={resolveImcl3Label(formData, imcl3Options)}
                onChange={() => {}}
                disabled
              />
            </>
          ) : (
            <>
              <FormField
                label="IMCL1 (Level 1)"
                name="IMCL1Code"
                as="select"
                value={formData.IMCL1Code ? String(formData.IMCL1Code) : ''}
                onChange={handleL1Change}
                error={errors.IMCL1Code}
                disabled={readOnly}
              >
                <option value="">Select Level 1...</option>
                {l1Options.map((opt) => {
                  const code = opt.IMCL1Code ?? opt.code
                  return (
                    <option key={code} value={String(code)}>
                      {opt.label || formatImcl1OptionLabel(opt)}
                    </option>
                  )
                })}
              </FormField>
              <FormField
                label="IMCL2 (Level 2)"
                name="IMCL2Code"
                as="select"
                value={formData.IMCL2Code ? String(formData.IMCL2Code) : ''}
                onChange={handleL2Change}
                error={errors.IMCL2Code}
                disabled={readOnly || !formData.IMCL1Code}
              >
                <option value="">Select Level 2...</option>
                {l2Options.map((opt) => {
                  const code = opt.IMCL2Code ?? opt.code
                  return (
                    <option key={code} value={String(code)}>
                      {opt.IMCL2Name || opt.imcl2Name || opt.label || String(code)}
                    </option>
                  )
                })}
              </FormField>
              <FormField
                label="IMCL3 (Level 3)"
                name="IMCL3Code"
                as="select"
                value={formData.IMCL3Code ? String(formData.IMCL3Code) : ''}
                onChange={handleL3Change}
                error={errors.IMCL3Code}
                disabled={readOnly || !formData.IMCL2Code}
              >
                <option value="">Select Level 3...</option>
                {l3Options.map((opt) => {
                  const code = opt.IMCL3Code ?? opt.code
                  return (
                    <option key={code} value={String(code)}>
                      {opt.IMCL3Name || opt.imcl3Name || opt.label || String(code)}
                    </option>
                  )
                })}
              </FormField>
            </>
          )}
        </div>
      </section>

      <section className="form-section">
        <h3 className="form-section__title">Basic Information</h3>
        <div className="user-form__grid">
          {isEdit && (
            <FormField label="Item Code" name="IMCL4Code" value={formData.IMCL4Code} onChange={handleChange} disabled />
          )}
          <FormField
            label="Item Name"
            name="IMCL4Name"
            value={formData.IMCL4Name}
            onChange={handleChange}
            error={errors.IMCL4Name}
            required
            disabled={readOnly}
          />
        </div>
      </section>

      <section className="form-section">
        <h3 className="form-section__title">Lookups</h3>
        <div className="user-form__grid">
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
            onSelect={({ code, name }) => handlePatch({ GroupCode: code, GroupName: name })}
          />
          <SetupLookupSelect
            label="Unit"
            name="UnitCode"
            value={formData.UnitCode || ''}
            displayName={formData.UnitName}
            options={unitOptions}
            loading={unitsLoading}
            readOnly={readOnly}
            error={errors.UnitCode}
            required
            placeholder="Select unit..."
            onSelect={({ code, name }) => handlePatch({ UnitCode: code, UnitName: name })}
          />
          <SetupLookupSelect
            label="Type"
            name="TypeCode"
            value={formData.TypeCode || ''}
            displayName={formData.TypeName}
            options={typeOptions}
            loading={typesLoading}
            readOnly={readOnly}
            error={errors.TypeCode}
            required
            placeholder="Select type..."
            onSelect={({ code, name }) => handlePatch({ TypeCode: code, TypeName: name })}
          />
          <SetupLookupSelect
            label="Store Code"
            name="StoreCode"
            value={formData.StoreCode || ''}
            displayName={formData.StoreName}
            options={storeOptions}
            loading={storesLoading}
            readOnly={readOnly}
            placeholder="Select store..."
            onSelect={({ code, name }) => handlePatch({ StoreCode: code, StoreName: name })}
          />
          <SetupLookupSelect
            label="Sales Tax"
            name="TaxCodeGST_SLE"
            value={formData.TaxCodeGST_SLE || ''}
            displayName={formData.TaxNameGST_SLE}
            options={taxOptions}
            loading={taxesLoading}
            readOnly={readOnly}
            placeholder="Select sales tax..."
            emptyLabel="No taxes — add in Taxes setup"
            onSelect={({ code, name }) => handlePatch({ TaxCodeGST_SLE: code, TaxNameGST_SLE: name })}
          />
          <SetupLookupSelect
            label="Purchase Tax"
            name="TaxCodeGST_PCH"
            value={formData.TaxCodeGST_PCH || ''}
            displayName={formData.TaxNameGST_PCH}
            options={taxOptions}
            loading={taxesLoading}
            readOnly={readOnly}
            placeholder="Select purchase tax..."
            emptyLabel="No taxes — add in Taxes setup"
            onSelect={({ code, name }) => handlePatch({ TaxCodeGST_PCH: code, TaxNameGST_PCH: name })}
          />
        </div>
      </section>

      <section className="form-section">
        <h3 className="form-section__title">Pricing</h3>
        <div className="user-form__grid">
          <FormField
            label="Sales Price"
            name="PriceSales"
            type="number"
            value={formData.PriceSales}
            onChange={handleChange}
            error={errors.PriceSales}
            disabled={readOnly}
            placeholder="0.00"
          />
          <FormField
            label="Purchase Price"
            name="PricePurchase"
            type="number"
            value={formData.PricePurchase}
            onChange={handleChange}
            error={errors.PricePurchase}
            disabled={readOnly}
            placeholder="0.00"
          />
          <FormField
            label="Discount %"
            name="DiscPer"
            type="number"
            value={formData.DiscPer}
            onChange={handleChange}
            error={errors.DiscPer}
            disabled={readOnly}
            placeholder="0–100"
          />
        </div>
      </section>

      <section className="form-section">
        <h3 className="form-section__title">Options</h3>
        <div className="user-form__checkboxes">
          <label className="checkbox-field">
            <input type="checkbox" name="IsSrNoRequired" checked={formData.IsSrNoRequired} onChange={handleChange} disabled={readOnly} />
            Serial Number Required
          </label>
          <label className="checkbox-field">
            <input type="checkbox" name="IsForEcom" checked={formData.IsForEcom} onChange={handleChange} disabled={readOnly} />
            Is For Ecommerce
          </label>
        </div>
      </section>

      <section className="form-section">
        <h3 className="form-section__title">Status</h3>
        <div className="user-form__checkboxes">
          <label className="checkbox-field">
            <input type="checkbox" name="IsActive" checked={formData.IsActive} onChange={handleChange} disabled={readOnly} />
            Active
          </label>
          <label className="checkbox-field">
            <input type="checkbox" name="IsLocked" checked={formData.IsLocked} onChange={handleChange} disabled={readOnly} />
            Locked
          </label>
        </div>
      </section>

      <section className="form-section">
        <h3 className="form-section__title">Image</h3>
        <div className="user-form__grid">
          <FormField
            label="Image Path"
            name="ImgPath"
            value={formData.ImgPath}
            onChange={handleChange}
            disabled={readOnly}
            placeholder="Image path"
          />
        </div>
      </section>
    </div>
  )
}

function isNumericField(value) {
  if (value === '' || value === null || value === undefined) return true
  return !Number.isNaN(Number(value))
}

/** Validation: required lookups + numeric pricing; discount 0–100 */
export function validateImcl4Form(formData) {
  const errors = {}

  if (!formData.IMCL4Name?.trim()) errors.IMCL4Name = 'Item Name is required'
  if (!Number(formData.GroupCode)) errors.GroupCode = 'Group is required'
  if (!Number(formData.UnitCode)) errors.UnitCode = 'Unit is required'
  if (!Number(formData.TypeCode)) errors.TypeCode = 'Type is required'

  if (!isNumericField(formData.PriceSales)) {
    errors.PriceSales = 'Sales Price must be numeric'
  }
  if (!isNumericField(formData.PricePurchase)) {
    errors.PricePurchase = 'Purchase Price must be numeric'
  }
  if (!isNumericField(formData.DiscPer)) {
    errors.DiscPer = 'Discount % must be numeric'
  } else {
    const disc = Number(formData.DiscPer)
    if (formData.DiscPer !== '' && formData.DiscPer != null && (disc < 0 || disc > 100)) {
      errors.DiscPer = 'Discount % must be between 0 and 100'
    }
  }

  return errors
}
