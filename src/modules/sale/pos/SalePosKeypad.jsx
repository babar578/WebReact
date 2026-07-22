const KEYS = [
  ['7', '8', '9'],
  ['4', '5', '6'],
  ['1', '2', '3'],
  ['C', '0', '⌫'],
]

export default function SalePosKeypad({ value, onChange, onApply, disabled, label }) {
  const handleKey = (key) => {
    if (disabled) return
    if (key === 'C') {
      onChange('')
      return
    }
    if (key === '⌫') {
      onChange(String(value || '').slice(0, -1))
      return
    }
    const next = `${value || ''}${key}`
    if (next.length > 8) return
    onChange(next)
  }

  return (
    <div className="pos-keypad">
      <div className="pos-keypad__display">
        <span className="pos-keypad__label">{label || 'Quantity'}</span>
        <span className="pos-keypad__value">{value || '0'}</span>
      </div>
      <div className="pos-keypad__grid">
        {KEYS.flat().map((key) => (
          <button
            key={key}
            type="button"
            className={`pos-keypad__key${key === 'C' ? ' pos-keypad__key--clear' : ''}${
              key === '⌫' ? ' pos-keypad__key--back' : ''
            }`}
            disabled={disabled}
            onClick={() => handleKey(key)}
          >
            {key}
          </button>
        ))}
      </div>
      <button
        type="button"
        className="pos-keypad__apply"
        disabled={disabled || !value}
        onClick={onApply}
      >
        Apply qty
      </button>
    </div>
  )
}
