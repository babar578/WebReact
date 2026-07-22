import FormField from './FormField'

/**
 * Reusable GL CL4 account dropdown.
 *
 * Stores the GL code in the parent form; displays account name via option labels.
 * When the user selects an account, onSelect receives { code, name } so the
 * paired name field (e.g. P_GLCL4NamePCH) stays in sync for save payloads.
 *
 * Options come from glAccountLookupService — swap that service when a dedicated
 * lookup API replaces the current GLCL4 list implementation.
 */
export default function GlAccountSelect({
  label,
  name,
  value,
  onSelect,
  options = [],
  readOnly = false,
  error,
  loading = false,
  required = false,
  displayName = '',
}) {
  const handleChange = (e) => {
    if (readOnly) return
    const code = Number(e.target.value) || 0
    const account = options.find((o) => Number(o.code) === code)
    onSelect({
      code,
      name: account?.name || '',
    })
  }

  const displayValue = value || ''

  if (readOnly) {
    const selected = options.find((o) => Number(o.code) === Number(value))
    const displayText =
      selected?.label || displayName || (value ? `Account #${value}` : '—')
    return (
      <FormField label={label} name={name} value={displayText} onChange={() => {}} disabled />
    )
  }

  return (
    <FormField
      label={label}
      name={name}
      as="select"
      value={displayValue}
      onChange={handleChange}
      error={error}
      required={required}
      disabled={loading}
    >
      <option value="">{loading ? 'Loading accounts...' : 'Select GL account...'}</option>
      {options.map((opt) => (
        <option key={opt.code} value={opt.code}>
          {opt.label}
        </option>
      ))}
    </FormField>
  )
}
