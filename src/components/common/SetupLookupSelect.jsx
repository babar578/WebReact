import FormField from './FormField'

/**
 * Reusable setup master lookup dropdown (Group, Unit, Type, Tax, IMCL3, …).
 *
 * Lookup architecture:
 *   - Options come from *LookupService (active rows from list APIs).
 *   - Parent form stores { codeField, nameField }; onSelect syncs both.
 *   - readOnly mode shows resolved display name (not a disabled select).
 *
 * Mirrors GlAccountSelect — swap the lookup service when a dedicated picker API exists.
 */
export default function SetupLookupSelect({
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
  placeholder = 'Select...',
  loadingLabel = 'Loading...',
  emptyLabel = 'No records found',
}) {
  const handleChange = (e) => {
    if (readOnly) return
    const code = Number(e.target.value) || 0
    const match = options.find((o) => Number(o.code) === code)
    onSelect({
      code,
      name: match?.name || '',
    })
  }

  const displayValue = value ? String(value) : ''
  const idleLabel = options.length === 0 ? emptyLabel : placeholder

  if (readOnly) {
    const selected = options.find((o) => Number(o.code) === Number(value))
    const displayText =
      selected?.label || displayName || (value ? `#${value}` : '—')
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
      <option value="">{loading ? loadingLabel : idleLabel}</option>
      {options.map((opt) => (
        <option key={opt.code} value={String(opt.code)}>
          {opt.label}
        </option>
      ))}
    </FormField>
  )
}
