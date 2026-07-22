import LookupCombobox from './LookupCombobox'

/**
 * Form-field lookup dropdown with search inside the open panel (not a separate box).
 */
export default function LookupDropdown({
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
  searchable = true,
  className = '',
}) {
  return (
    <LookupCombobox
      label={label}
      name={name}
      value={value}
      onSelect={onSelect}
      options={options}
      readOnly={readOnly}
      error={error}
      loading={loading}
      required={required}
      displayName={displayName}
      placeholder={placeholder}
      searchPlaceholder={
        searchable ? `Search ${label || name || 'description'}...` : 'Search...'
      }
      emptyLabel="No records found"
      className={className}
    />
  )
}
