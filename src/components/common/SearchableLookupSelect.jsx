import { useMemo, useState } from 'react'
import FormField from './FormField'

/**
 * Searchable lookup — filterable dropdown for currency, account, department, employee.
 * Uses native datalist for search + select for keyboard accessibility.
 */
export default function SearchableLookupSelect({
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
  placeholder = 'Search or select...',
  emptyLabel = 'No records found',
}) {
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return options
    return options.filter(
      (o) =>
        String(o.code).includes(term) ||
        (o.name || '').toLowerCase().includes(term) ||
        (o.label || '').toLowerCase().includes(term)
    )
  }, [options, search])

  const handleSelectChange = (e) => {
    const code = Number(e.target.value) || 0
    const match = options.find((o) => Number(o.code) === code)
    onSelect({ code, name: match?.name || '', option: match })
    setSearch('')
  }

  if (readOnly) {
    const selected = options.find((o) => Number(o.code) === Number(value))
    const displayText = selected?.label || displayName || (value ? `#${value}` : '—')
    return <FormField label={label} name={name} value={displayText} onChange={() => {}} disabled />
  }

  const selected = options.find((o) => Number(o.code) === Number(value))

  return (
    <div className={`form-field searchable-lookup ${error ? 'form-field--error' : ''}`}>
      {label && (
        <label htmlFor={`${name}-search`} className="form-field__label">
          {label}
          {required && <span className="form-field__required">*</span>}
        </label>
      )}
      <input
        id={`${name}-search`}
        type="search"
        className="form-field__input searchable-lookup__search"
        placeholder={loading ? 'Loading...' : placeholder}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        disabled={loading}
        list={`${name}-datalist`}
        autoComplete="off"
      />
      <datalist id={`${name}-datalist`}>
        {filtered.map((opt) => (
          <option key={opt.code} value={opt.label} />
        ))}
      </datalist>
      <select
        id={name}
        name={name}
        className="form-field__input searchable-lookup__select"
        value={value ? String(value) : ''}
        onChange={handleSelectChange}
        disabled={loading}
        required={required}
      >
        <option value="">
          {loading ? 'Loading...' : options.length === 0 ? emptyLabel : placeholder}
        </option>
        {filtered.map((opt) => (
          <option key={opt.code} value={String(opt.code)}>
            {opt.label}
          </option>
        ))}
      </select>
      {selected && !search && (
        <span className="searchable-lookup__selected">{selected.label}</span>
      )}
      {error && <span className="form-field__error">{error}</span>}
    </div>
  )
}
