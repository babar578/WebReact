import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react'

const MAX_VISIBLE = 150

function formatSelectedLabel(code, name) {
  const c = Number(code) || 0
  const n = (name || '').trim()
  if (c && n) return `${c} | ${n}`
  return n || (c ? `#${c}` : '')
}

/** Filter lookup options by code, name, label, or abbreviation (description). */
export function filterLookupOptions(options, term) {
  const q = term.trim().toLowerCase()
  if (!q) return options
  return options.filter(
    (o) =>
      String(o.code).includes(q) ||
      (o.name || '').toLowerCase().includes(q) ||
      (o.label || '').toLowerCase().includes(q) ||
      (o.abbr || '').toLowerCase().includes(q)
  )
}

/**
 * Searchable lookup combobox — search field lives inside the open dropdown panel.
 */
export default function LookupCombobox({
  label,
  name,
  value,
  onSelect,
  options = [],
  readOnly = false,
  error,
  loading = false,
  disabled = false,
  required = false,
  displayName = '',
  placeholder = 'Select...',
  emptyLabel = 'No matches',
  searchPlaceholder = 'Search description...',
  compact = false,
  className = '',
  onKeyDown,
}) {
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState('')
  const [panelRect, setPanelRect] = useState(null)
  const rootRef = useRef(null)
  const triggerRef = useRef(null)
  const searchRef = useRef(null)
  const id = useId()

  const selected = useMemo(
    () => options.find((o) => Number(o.code) === Number(value)),
    [options, value]
  )

  const allFiltered = useMemo(() => filterLookupOptions(options, filter), [options, filter])
  const filtered = useMemo(() => allFiltered.slice(0, MAX_VISIBLE), [allFiltered])
  const hiddenCount = Math.max(0, allFiltered.length - MAX_VISIBLE)

  useEffect(() => {
    if (!open) return undefined
    const onDocClick = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false)
    }
    const onScroll = (e) => {
      if (rootRef.current?.contains(e.target)) return
      setOpen(false)
    }
    document.addEventListener('mousedown', onDocClick)
    window.addEventListener('scroll', onScroll, true)
    return () => {
      document.removeEventListener('mousedown', onDocClick)
      window.removeEventListener('scroll', onScroll, true)
    }
  }, [open])

  const updatePanelRect = () => {
    if (!triggerRef.current) return
    const rect = triggerRef.current.getBoundingClientRect()
    setPanelRect({
      top: rect.bottom + 2,
      left: rect.left,
      width: Math.max(rect.width, compact ? 280 : 260),
    })
  }

  useLayoutEffect(() => {
    if (!open) {
      setPanelRect(null)
      return
    }
    updatePanelRect()
    window.addEventListener('resize', updatePanelRect)
    return () => window.removeEventListener('resize', updatePanelRect)
  }, [open, compact])

  useEffect(() => {
    if (!open) return
    setFilter('')
    const t = setTimeout(() => searchRef.current?.focus(), 0)
    return () => clearTimeout(t)
  }, [open])

  const displayText =
    selected?.label ||
    (value && displayName ? formatSelectedLabel(value, displayName) : displayName) ||
    (value ? `#${value}` : '')
  const isDisabled = loading || disabled

  const handlePick = (opt) => {
    onSelect({ code: opt.code, name: opt.name || '', option: opt })
    setOpen(false)
    setFilter('')
  }

  if (readOnly) {
    if (compact) return <span>{displayText || '—'}</span>
    return (
      <div className={`form-field ${className}`}>
        {label && <span className="form-field__label">{label}</span>}
        <div className="form-field__input" style={{ background: 'var(--color-bg-muted)' }}>
          {displayText || '—'}
        </div>
      </div>
    )
  }

  return (
    <div
      ref={rootRef}
      className={`lookup-combobox${compact ? ' lookup-combobox--compact' : ''}${error ? ' lookup-combobox--error' : ''} ${className}`.trim()}
    >
      {!compact && label && (
        <label htmlFor={`${id}-trigger`} className="form-field__label">
          {label}
          {required && <span className="form-field__required">*</span>}
        </label>
      )}
      <button
        ref={triggerRef}
        type="button"
        id={`${id}-trigger`}
        name={name}
        className={`lookup-combobox__trigger form-field__input${compact ? ' ajv-grid-input ajv-grid-input--lookup' : ''}`}
        disabled={isDisabled}
        onClick={() => !isDisabled && setOpen((v) => !v)}
        onKeyDown={onKeyDown}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={compact ? label || placeholder : undefined}
      >
        <span
          className={`lookup-combobox__value${!displayText ? ' lookup-combobox__value--placeholder' : ''}`}
        >
          {loading ? 'Loading...' : displayText || placeholder}
        </span>
        <span className="lookup-combobox__chevron" aria-hidden>
          ▾
        </span>
      </button>

      {open && panelRect && (
        <div
          className="lookup-combobox__panel"
          style={{
            position: 'fixed',
            top: panelRect.top,
            left: panelRect.left,
            width: panelRect.width,
            zIndex: 2100,
          }}
        >
          <input
            ref={searchRef}
            type="search"
            className="lookup-combobox__search form-field__input"
            placeholder={searchPlaceholder}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation()
                setOpen(false)
              }
            }}
            aria-label={`Search ${label || name || 'options'}`}
          />
          <ul className="lookup-combobox__list" role="listbox" aria-label={label || name}>
            {filtered.length === 0 ? (
              <li className="lookup-combobox__empty">
                {loading ? 'Loading...' : options.length === 0 ? emptyLabel : emptyLabel}
              </li>
            ) : (
              filtered.map((opt, idx) => (
                <li
                  key={`${name}-${opt.code}-${idx}`}
                  role="option"
                  aria-selected={Number(opt.code) === Number(value)}
                  className={`lookup-combobox__option${
                    Number(opt.code) === Number(value) ? ' lookup-combobox__option--selected' : ''
                  }`}
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => handlePick(opt)}
                >
                  {opt.label}
                </li>
              ))
            )}
            {hiddenCount > 0 && (
              <li className="lookup-combobox__more">
                {hiddenCount} more — type to narrow search
              </li>
            )}
          </ul>
        </div>
      )}

      {!compact && error && <span className="form-field__error">{error}</span>}
    </div>
  )
}
