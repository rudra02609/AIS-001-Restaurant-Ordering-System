import { useEffect } from 'react'
import { X } from 'lucide-react'

export function AdminHeader({ title, subtitle, action }) {
  return (
    <div className="admin-header">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export default function AdminDialog({
  open,
  onClose,
  title,
  subtitle,
  children,
  footer,
  drawer = false,
  width,
}) {
  useEffect(() => {
    if (!open) return undefined
    function handleKey(event) {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKey)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className={`admin-dialog-overlay ${drawer ? 'admin-dialog-overlay--drawer' : ''}`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className={`admin-dialog ${drawer ? 'admin-dialog--drawer' : ''}`}
        style={width ? { width } : undefined}
        role="dialog"
        aria-modal="true"
      >
        <div className="admin-dialog__head">
          <div>
            <h2>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </div>
          <button type="button" className="admin-icon-btn" aria-label="Close dialog" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <div className="admin-dialog__body">{children}</div>
        {footer && <div className="admin-dialog__footer">{footer}</div>}
      </div>
    </div>
  )
}

export function AdminBadge({ tone = 'green', children, dot = false }) {
  return (
    <span className={`admin-badge admin-badge--${tone}`}>
      {dot && <span className="admin-badge__dot" />}
      {children}
    </span>
  )
}
