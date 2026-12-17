import { Minus, Plus } from 'lucide-react'

export default function Stepper({ value, onChange, min = 1, label = 'Quantity', compact = false }) {
  return (
    <div className={`stepper ${compact ? 'stepper--compact' : ''}`} role="group" aria-label={label}>
      <button
        type="button"
        className="stepper__btn"
        aria-label="Decrease quantity"
        onClick={() => onChange(Math.max(min - 1, value - 1))}
        disabled={value <= min}
      >
        <Minus size={14} />
      </button>
      <span className="stepper__value" aria-live="polite">
        {value}
      </span>
      <button type="button" className="stepper__btn" aria-label="Increase quantity" onClick={() => onChange(value + 1)}>
        <Plus size={14} />
      </button>
    </div>
  )
}
