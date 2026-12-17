import { useState } from 'react'
import { AlertCircle } from 'lucide-react'
import AdminDialog from './AdminDialog.jsx'
import { useAdmin } from '../context/AdminContext.jsx'

export default function AdminLoginDialog({ open, onClose }) {
  const { login, error } = useAdmin()
  const [email, setEmail] = useState('admin@ais001.local')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [localError, setLocalError] = useState('')

  async function handleSubmit(event) {
    event.preventDefault()
    setLocalError('')
    if (!email || !password) {
      setLocalError('Email and password are required')
      return
    }
    setIsSubmitting(true)
    try {
      await login(email, password)
      onClose()
    } catch (err) {
      setLocalError(err.message || 'Login failed')
    } finally {
      setIsSubmitting(false)
    }
  }

  const displayError = localError || error

  return (
    <AdminDialog
      open={open}
      onClose={onClose}
      title="Admin Sign In"
      subtitle="Enter your admin credentials"
      width="400px"
    >
      <form onSubmit={handleSubmit} className="admin-form">
        {displayError && (
          <div className="admin-alert admin-alert--error">
            <AlertCircle size={16} />
            <span>{displayError}</span>
          </div>
        )}
        <div className="admin-field">
          <label htmlFor="admin-email" className="admin-label">
            Email
          </label>
          <input
            id="admin-email"
            type="email"
            className="admin-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="admin@ais001.local"
            disabled={isSubmitting}
            autoFocus
          />
        </div>
        <div className="admin-field">
          <label htmlFor="admin-password" className="admin-label">
            Password
          </label>
          <input
            id="admin-password"
            type="password"
            className="admin-input"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            disabled={isSubmitting}
          />
          <p className="admin-hint">Default: ChangeMe123!</p>
        </div>
        <div className="admin-actions">
          <button type="button" className="btn btn--ghost-dark" onClick={onClose} disabled={isSubmitting}>
            Cancel
          </button>
          <button type="submit" className="btn btn--forest" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </div>
      </form>
    </AdminDialog>
  )
}
