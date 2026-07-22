/**
 * Reusable form input — keeps label + error + input consistent across modules.
 */
export default function FormField({
  label,
  name,
  type = 'text',
  value,
  onChange,
  error,
  required = false,
  disabled = false,
  placeholder,
  as = 'input',
  children,
}) {
  const Tag = as

  return (
    <div className={`form-field ${error ? 'form-field--error' : ''}`}>
      {label && (
        <label htmlFor={name} className="form-field__label">
          {label}
          {required && <span className="form-field__required">*</span>}
        </label>
      )}
      {as === 'select' ? (
        <select
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          disabled={disabled}
          className="form-field__input"
        >
          {children}
        </select>
      ) : (
        <Tag
          id={name}
          name={name}
          type={type}
          value={value}
          onChange={onChange}
          disabled={disabled}
          placeholder={placeholder}
          className="form-field__input"
        />
      )}
      {error && <span className="form-field__error">{error}</span>}
    </div>
  )
}
