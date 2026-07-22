import { useEffect, useMemo, useState } from 'react'
import FormField from '../../components/common/FormField'
import { COA3_TYPES, isPartyType } from '../../constants/coaAccountTypes'
import { shopParameterService } from '../../services/shopParameterService'
import {
  buildGlcl4Abbr,
  extractAbbrSuffix,
  padFourDigits,
} from './glclAbbrUtils'

function usePrmLookup(enabled) {
  const [all, setAll] = useState([])

  useEffect(() => {
    if (!enabled) {
      setAll([])
      return
    }
    let cancelled = false
    shopParameterService
      .getParameters()
      .then((rows) => {
        if (!cancelled) setAll(rows || [])
      })
      .catch(() => {
        if (!cancelled) setAll([])
      })
    return () => {
      cancelled = true
    }
  }, [enabled])

  return useMemo(() => {
    const byType = (prmType) =>
      (all || []).filter(
        (r) =>
          String(r.PrmType || '').toUpperCase() === prmType && r.IsActive !== false
      )
    return {
      AREA: byType('AREA'),
      ZONE: byType('ZONE'),
      TERR: byType('TERR'),
      DIST: byType('DIST'),
      DIVS: byType('DIVS'),
      CHNL: byType('CHNL'),
      SCHN: byType('SCHN'),
    }
  }, [all])
}

/**
 * Shared Level IV form — used by full COAL4 setup and typed party screens.
 * Party / geo panel is shown only when parent type is VENDOR or CUSTOMER.
 */
export function Glcl4FormFields({
  formData,
  errors,
  onChange,
  isEdit = false,
  glcl1Options = [],
  glcl2Options = [],
  glcl3Options = [],
  lockParents = false,
  lockParentL3 = false,
  forceMinimal = false,
  showTypeSelect = true,
}) {
  const accountType = String(formData.GLCL3Type || formData.GLCL4Type || '').toUpperCase()
  const showParty = !forceMinimal && isPartyType(accountType)
  const prmLookup = usePrmLookup(showParty)

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    onChange(name, type === 'checkbox' ? checked : value)
  }

  const filteredL2 = glcl2Options.filter(
    (o) => !formData.GLCL1Code || Number(o.GLCL1Code) === Number(formData.GLCL1Code)
  )
  const filteredL3 = glcl3Options.filter(
    (o) => !formData.GLCL2Code || Number(o.GLCL2Code) === Number(formData.GLCL2Code)
  )

  const parentL3 = useMemo(() => {
    return (
      glcl3Options.find((o) => Number(o.GLCL3Code) === Number(formData.GLCL3Code)) || null
    )
  }, [glcl3Options, formData.GLCL3Code])

  const parentAbbr = parentL3?.GLCL3Abbr || formData.GLCL3Abbr || ''

  useEffect(() => {
    if (!formData.GLCL4Abbr || formData.AbbrSuffix) return
    const local = extractAbbrSuffix(formData.GLCL4Abbr, parentAbbr)
    if (local) onChange({ AbbrSuffix: padFourDigits(local) })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formData.GLCL4Abbr, parentAbbr])

  const handleL1Change = (e) => {
    const code = Number(e.target.value)
    const parent = glcl1Options.find((o) => Number(o.GLCL1Code) === code)
    onChange({
      GLCL1Code: code,
      GLCL2Code: 0,
      GLCL3Code: 0,
      GLCL1Type: parent?.GLCL1Type || '',
      GLCL1NameXX: parent ? `${parent.GLCL1Abbr} [${parent.GLCL1Name}]` : '',
      AbbrSuffix: '',
      GLCL4Abbr: '',
    })
  }

  const handleL2Change = (e) => {
    const code = Number(e.target.value)
    const parent = glcl2Options.find((o) => Number(o.GLCL2Code) === code)
    const updates = { GLCL2Code: code, GLCL3Code: 0, AbbrSuffix: '', GLCL4Abbr: '' }
    if (parent) {
      updates.GLCL2NameXX = parent.GLCL2NameXX || `${parent.GLCL2Abbr} [${parent.GLCL2Name}]`
      if (!formData.GLCL1Code) {
        updates.GLCL1Code = parent.GLCL1Code
        updates.GLCL1Type = parent.GLCL1Type
        updates.GLCL1NameXX = parent.GLCL1NameXX
      }
    }
    onChange(updates)
  }

  const handleL3Change = (e) => {
    const code = Number(e.target.value)
    const parent = glcl3Options.find((o) => Number(o.GLCL3Code) === code)
    if (!parent) {
      onChange({ GLCL3Code: code })
      return
    }
    const suffix = formData.AbbrSuffix || ''
    const updates = {
      GLCL3Code: code,
      GLCL3Name: parent.GLCL3Name,
      GLCL3Type: parent.GLCL3Type,
      GLCL3Abbr: parent.GLCL3Abbr,
      GLCL4Type: parent.GLCL3Type,
      GLCL3NameXX: parent.GLCL3NameXX || `${parent.GLCL3Abbr} [${parent.GLCL3Name}]`,
      GLCL4Abbr: buildGlcl4Abbr(parent.GLCL3Abbr, suffix),
    }
    if (!formData.GLCL2Code) {
      updates.GLCL2Code = parent.GLCL2Code
      updates.GLCL2NameXX = parent.GLCL2NameXX
    }
    if (!formData.GLCL1Code && parent.GLCL1Code) {
      updates.GLCL1Code = parent.GLCL1Code
      updates.GLCL1Type = parent.GLCL1Type
      updates.GLCL1NameXX = parent.GLCL1NameXX
    }
    onChange(updates)
  }

  const handleAbbrSuffixChange = (e) => {
    const suffix = padFourDigits(e.target.value)
    const abbrParent = parentAbbr || formData.GLCL3Abbr || ''
    onChange({
      AbbrSuffix: suffix,
      GLCL4Abbr: buildGlcl4Abbr(abbrParent, suffix),
    })
  }

  const handleTypeChange = (e) => {
    const value = e.target.value
    onChange({ GLCL4Type: value, GLCL3Type: formData.GLCL3Type || value })
  }

  const prmSelect = (label, name, options) => (
    <FormField
      label={label}
      name={name}
      as="select"
      value={formData[name] || ''}
      onChange={(e) => onChange(name, Number(e.target.value) || 0)}
      error={errors[name]}
    >
      <option value="0">— Select —</option>
      {(options || []).map((opt) => (
        <option key={opt.PrmCode} value={opt.PrmCode}>
          {opt.PrmName}
        </option>
      ))}
    </FormField>
  )

  return (
    <div className="user-form">
      <div className="user-form__grid">
        {!lockParentL3 && (
          <>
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
            <FormField
              label="Level 3 Account"
              name="GLCL3Code"
              as="select"
              value={formData.GLCL3Code || ''}
              onChange={handleL3Change}
              error={errors.GLCL3Code}
              required
              disabled={lockParents || !formData.GLCL2Code}
            >
              <option value="">Select Level 3...</option>
              {filteredL3.map((opt) => (
                <option key={opt.GLCL3Code} value={opt.GLCL3Code}>
                  {opt.GLCL3Abbr} — {opt.GLCL3Name} ({opt.GLCL3Type})
                </option>
              ))}
            </FormField>
          </>
        )}

        {lockParentL3 && (
          <>
            <FormField
              label="Parent COA III"
              name="GLCL3NameXX"
              value={
                formData.GLCL3NameXX ||
                `${formData.GLCL3Abbr || parentAbbr || ''} [${formData.GLCL3Name || ''}]`
              }
              onChange={handleChange}
              disabled
            />
            <FormField
              label="Parent Type"
              name="GLCL3Type"
              value={formData.GLCL3Type}
              onChange={handleChange}
              disabled
            />
          </>
        )}

        {parentL3 && !lockParentL3 && (
          <>
            <FormField
              label="Level 3 Abbreviation"
              name="parentAbbr"
              value={parentAbbr}
              onChange={handleChange}
              disabled
            />
            <FormField
              label="Level 3 Name"
              name="GLCL3Name"
              value={formData.GLCL3Name}
              onChange={handleChange}
              disabled
            />
            <FormField
              label="Level 3 Type"
              name="GLCL3Type"
              value={formData.GLCL3Type}
              onChange={handleChange}
              disabled
            />
          </>
        )}

        {isEdit && (
          <FormField
            label="Level 4 Code"
            name="GLCL4Code"
            value={formData.GLCL4Code}
            onChange={handleChange}
            disabled
          />
        )}

        {showTypeSelect && (
          <FormField
            label="Account Type"
            name="GLCL4Type"
            as="select"
            value={formData.GLCL4Type || formData.GLCL3Type || ''}
            onChange={handleTypeChange}
            error={errors.GLCL4Type}
          >
            {COA3_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </FormField>
        )}

        <FormField
          label="Account Name"
          name="GLCL4Name"
          value={formData.GLCL4Name}
          onChange={handleChange}
          error={errors.GLCL4Name}
          required
          maxLength={40}
        />

        <FormField
          label="Local Abbr (4 digits)"
          name="AbbrSuffix"
          value={formData.AbbrSuffix || ''}
          onChange={handleAbbrSuffixChange}
          error={errors.GLCL4Abbr || errors.AbbrSuffix}
          required
          placeholder="e.g. 0001"
          maxLength={4}
          disabled={!formData.GLCL3Code && !lockParentL3}
        />
        <FormField
          label="Full Abbreviation"
          name="GLCL4Abbr"
          value={formData.GLCL4Abbr}
          onChange={handleChange}
          disabled
        />
      </div>

      {showParty && (
        <>
          <h3 className="user-form__section-title">Party / Contact</h3>
          <div className="user-form__grid">
            <FormField
              label="Contact Person"
              name="CPerson"
              value={formData.CPerson}
              onChange={handleChange}
              error={errors.CPerson}
              required
              maxLength={200}
            />
            <FormField label="Title 1" name="Title1" value={formData.Title1} onChange={handleChange} />
            <FormField label="Title 2" name="Title2" value={formData.Title2} onChange={handleChange} />
            <FormField
              label="Address"
              name="PAddress"
              value={formData.PAddress}
              onChange={handleChange}
              error={errors.PAddress}
              required
              maxLength={200}
            />
            <FormField label="Phone" name="Phone" value={formData.Phone} onChange={handleChange} />
            <FormField
              label="Mobile"
              name="Mobile"
              value={formData.Mobile}
              onChange={handleChange}
              error={errors.Mobile}
              required
              maxLength={50}
            />
            <FormField
              label="Email"
              name="Email"
              type="email"
              value={formData.Email}
              onChange={handleChange}
              error={errors.Email}
              required
              maxLength={50}
            />
            <FormField label="CNIC No" name="CNICNo" value={formData.CNICNo} onChange={handleChange} />
            <FormField label="NTN No" name="NTNNo" value={formData.NTNNo} onChange={handleChange} />
            <FormField label="GST No" name="GSTNo" value={formData.GSTNo} onChange={handleChange} />
            <FormField
              label="Limit Amount"
              name="LimitAmt"
              type="number"
              value={formData.LimitAmt}
              onChange={handleChange}
              error={errors.LimitAmt}
              required
            />
            <FormField
              label="Limit Invoice"
              name="LimitInv"
              type="number"
              value={formData.LimitInv}
              onChange={handleChange}
              error={errors.LimitInv}
              required
            />
            <FormField
              label="Reading"
              name="Reading"
              type="number"
              value={formData.Reading ?? 0}
              onChange={handleChange}
            />
            <FormField
              label="Due Days"
              name="DueDays"
              type="number"
              value={formData.DueDays}
              onChange={handleChange}
            />
            <FormField label="Bank Name" name="BankName" value={formData.BankName} onChange={handleChange} />
            <FormField
              label="Bank Account No"
              name="BankAcNo"
              value={formData.BankAcNo}
              onChange={handleChange}
            />
          </div>

          <h3 className="user-form__section-title">Geo / Channel</h3>
          <div className="user-form__grid">
            {prmSelect('Area', 'PrmCodeArea', prmLookup.AREA)}
            {prmSelect('Zone', 'PrmCodeZone', prmLookup.ZONE)}
            {prmSelect('Territory', 'PrmCodeTerr', prmLookup.TERR)}
            {prmSelect('Distribution', 'PrmCodeDist', prmLookup.DIST)}
            {prmSelect('Division', 'PrmCodeDivs', prmLookup.DIVS)}
            {prmSelect('Channel', 'PrmCodeChnl', prmLookup.CHNL)}
            {prmSelect('Sub Channel', 'PrmCodeSchn', prmLookup.SCHN)}
          </div>
        </>
      )}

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

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateGlcl4Form(formData, { requireParents = true } = {}) {
  const errors = {}
  if (requireParents) {
    if (!formData.GLCL1Code) errors.GLCL1Code = 'Level 1 Account is required'
    if (!formData.GLCL2Code) errors.GLCL2Code = 'Level 2 Account is required'
  }
  if (!formData.GLCL3Code) errors.GLCL3Code = 'Level 3 Account is required'
  if (!formData.GLCL4Name?.trim()) errors.GLCL4Name = 'Account Name is required'
  else if (formData.GLCL4Name.trim().length > 40) errors.GLCL4Name = 'Max 40 characters'

  if (!formData.GLCL4Abbr?.trim()) {
    errors.GLCL4Abbr = 'Abbreviation is required'
  } else if (formData.GLCL4Abbr.trim().length > 40) {
    errors.GLCL4Abbr = 'Max 40 characters'
  }

  const type = String(formData.GLCL4Type || formData.GLCL3Type || '').toUpperCase()
  if (isPartyType(type)) {
    if (!formData.CPerson?.trim()) errors.CPerson = 'Contact Person is required'
    if (!formData.PAddress?.trim()) errors.PAddress = 'Address is required'
    if (!formData.Mobile?.trim()) errors.Mobile = 'Mobile is required'
    if (!formData.Email?.trim()) {
      errors.Email = 'Email is required'
    } else if (!EMAIL_RE.test(formData.Email.trim())) {
      errors.Email = 'Enter a valid email'
    }
    if (Number(formData.LimitAmt) < 0) errors.LimitAmt = 'Limit Amount must be ≥ 0'
    if (Number(formData.LimitInv) < 0) errors.LimitInv = 'Limit Invoice must be ≥ 0'
  }

  return errors
}
