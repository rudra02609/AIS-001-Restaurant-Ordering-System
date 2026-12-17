import { useEffect, useState } from 'react'
import AdminDialog, { AdminHeader } from './AdminDialog.jsx'
import { getAdminSettings, updateAdminSettings } from '../api/admin'

const emptySettings = {
  name: '',
  description: '',
  logoUrl: '',
  phone: '',
  email: '',
  addressLine: '',
  city: '',
  openingHours: '',
  deliveryEnabled: true,
  pickupEnabled: true,
  taxPercent: '5',
  deliveryFee: '40',
  currency: 'INR',
  paymentMethods: ['COD', 'SANDBOX_ONLINE'],
}

export default function Settings() {
  const [form, setForm] = useState(emptySettings)
  const [isLoading, setIsLoading] = useState(true)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState('')
  const [savedOpen, setSavedOpen] = useState(false)

  useEffect(() => {
    let active = true
    async function load() {
      try {
        setIsLoading(true)
        setError('')
        const data = await getAdminSettings()
        if (!active || !data) return
        setForm({
          name: data.name || '',
          description: data.description || '',
          logoUrl: data.logoUrl || '',
          phone: data.phone || '',
          email: data.email || '',
          addressLine: data.addressLine || '',
          city: data.city || '',
          openingHours: data.openingHours || '',
          deliveryEnabled: Boolean(data.deliveryEnabled),
          pickupEnabled: Boolean(data.pickupEnabled),
          taxPercent: String(data.taxPercent ?? 5),
          deliveryFee: String(data.deliveryFee ?? 40),
          currency: data.currency || 'INR',
          paymentMethods: Array.isArray(data.paymentMethods) && data.paymentMethods.length > 0
            ? data.paymentMethods
            : ['COD', 'SANDBOX_ONLINE'],
        })
      } catch (err) {
        if (!active) return
        setError(err.message || 'Failed to load restaurant settings.')
      } finally {
        if (active) setIsLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [])

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  function togglePaymentMethod(method) {
    setForm((prev) => {
      const exists = prev.paymentMethods.includes(method)
      const next = exists
        ? prev.paymentMethods.filter((m) => m !== method)
        : [...prev.paymentMethods, method]
      return { ...prev, paymentMethods: next }
    })
  }

  async function handleSave() {
    setError('')
    const taxPercent = Number(form.taxPercent)
    const deliveryFee = Number(form.deliveryFee)
    if (form.name.trim().length < 2) {
      setError('Restaurant name must be at least 2 characters.')
      return
    }
    if (!Number.isFinite(taxPercent) || taxPercent < 0 || taxPercent > 100) {
      setError('Tax rate must be between 0 and 100.')
      return
    }
    if (!Number.isFinite(deliveryFee) || deliveryFee < 0) {
      setError('Delivery charge must be 0 or greater.')
      return
    }
    if (form.paymentMethods.length === 0) {
      setError('At least one payment method must be enabled.')
      return
    }

    setIsSaving(true)
    try {
      await updateAdminSettings({
        name: form.name.trim(),
        description: form.description.trim(),
        logoUrl: form.logoUrl.trim() || null,
        phone: form.phone.trim(),
        email: form.email.trim(),
        addressLine: form.addressLine.trim(),
        city: form.city.trim(),
        openingHours: form.openingHours.trim(),
        deliveryEnabled: form.deliveryEnabled,
        pickupEnabled: form.pickupEnabled,
        taxPercent,
        deliveryFee,
        currency: form.currency.trim().toUpperCase() || 'INR',
        paymentMethods: form.paymentMethods,
      })
      setSavedOpen(true)
    } catch (err) {
      setError(err.message || 'Failed to save settings.')
    } finally {
      setIsSaving(false)
    }
  }

  if (isLoading) {
    return (
      <div className="admin-page">
        <AdminHeader title="Restaurant settings" subtitle="Loading settings…" />
      </div>
    )
  }

  const initials = (form.name || 'A')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('')

  return (
    <div className="admin-page">
      <AdminHeader
        title="Restaurant settings"
        subtitle="Manage AANGAN’s contact information, hours and payment methods."
        action={
          <button type="button" className="admin-btn admin-btn--primary" onClick={handleSave} disabled={isSaving}>
            {isSaving ? 'Saving…' : 'Save changes'}
          </button>
        }
      />

      {error && <div className="admin-alert admin-alert--error">{error}</div>}

      <div className="admin-settings">
        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2>Restaurant profile</h2>
              <p>Business details stored in the database.</p>
            </div>
          </div>
          <div className="admin-profile">
            <span className="admin-avatar">{initials || 'AA'}</span>
          </div>
          <div className="admin-form">
            <label className="admin-field">
              <span>Restaurant name</span>
              <input value={form.name} onChange={(event) => update('name', event.target.value)} disabled={isSaving} />
            </label>
            <label className="admin-field">
              <span>Contact phone</span>
              <input value={form.phone} onChange={(event) => update('phone', event.target.value)} disabled={isSaving} />
            </label>
            <label className="admin-field">
              <span>Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(event) => update('email', event.target.value)}
                disabled={isSaving}
              />
            </label>
            <label className="admin-field">
              <span>Address</span>
              <input
                value={form.addressLine}
                onChange={(event) => update('addressLine', event.target.value)}
                disabled={isSaving}
              />
            </label>
            <label className="admin-field">
              <span>City</span>
              <input value={form.city} onChange={(event) => update('city', event.target.value)} disabled={isSaving} />
            </label>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2>Hours and fulfilment</h2>
              <p>Timezone: Asia / Kolkata.</p>
            </div>
          </div>
          <div className="admin-form">
            <label className="admin-field">
              <span>Opening hours</span>
              <input
                value={form.openingHours}
                onChange={(event) => update('openingHours', event.target.value)}
                disabled={isSaving}
              />
            </label>
            <label className="admin-field">
              <span>Delivery</span>
              <select
                value={form.deliveryEnabled ? 'enabled' : 'disabled'}
                onChange={(event) => update('deliveryEnabled', event.target.value === 'enabled')}
                disabled={isSaving}
              >
                <option value="enabled">Enabled</option>
                <option value="disabled">Disabled</option>
              </select>
            </label>
            <label className="admin-field">
              <span>Pickup</span>
              <select
                value={form.pickupEnabled ? 'enabled' : 'disabled'}
                onChange={(event) => update('pickupEnabled', event.target.value === 'enabled')}
                disabled={isSaving}
              >
                <option value="enabled">Enabled</option>
                <option value="disabled">Disabled</option>
              </select>
            </label>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2>Taxes and fees</h2>
              <p>Applied server-side during checkout.</p>
            </div>
          </div>
          <div className="admin-form">
            <label className="admin-field">
              <span>Tax rate (%)</span>
              <input
                type="number"
                min="0"
                max="100"
                step="0.1"
                value={form.taxPercent}
                onChange={(event) => update('taxPercent', event.target.value)}
                disabled={isSaving}
              />
            </label>
            <label className="admin-field">
              <span>Delivery charge ({form.currency})</span>
              <input
                type="number"
                min="0"
                step="1"
                value={form.deliveryFee}
                onChange={(event) => update('deliveryFee', event.target.value)}
                disabled={isSaving}
              />
            </label>
            <label className="admin-field">
              <span>Currency</span>
              <input
                value={form.currency}
                maxLength={3}
                onChange={(event) => update('currency', event.target.value)}
                disabled={isSaving}
              />
            </label>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2>Payment methods</h2>
              <p>No real payments are collected.</p>
            </div>
            <span className="admin-tag">SANDBOX</span>
          </div>
          <div className="admin-form">
            <label className="admin-field">
              <span>Cash on Delivery</span>
              <select
                value={form.paymentMethods.includes('COD') ? 'enabled' : 'disabled'}
                onChange={() => togglePaymentMethod('COD')}
                disabled={isSaving}
              >
                <option value="enabled">Enabled</option>
                <option value="disabled">Disabled</option>
              </select>
            </label>
            <label className="admin-field">
              <span>Sandbox online payment</span>
              <select
                value={form.paymentMethods.includes('SANDBOX_ONLINE') ? 'enabled' : 'disabled'}
                onChange={() => togglePaymentMethod('SANDBOX_ONLINE')}
                disabled={isSaving}
              >
                <option value="enabled">Enabled</option>
                <option value="disabled">Disabled</option>
              </select>
            </label>
          </div>
        </section>
      </div>

      <AdminDialog
        open={savedOpen}
        onClose={() => setSavedOpen(false)}
        title="Changes saved"
        subtitle="Restaurant settings have been updated."
      >
        <button type="button" className="admin-btn admin-btn--primary" onClick={() => setSavedOpen(false)}>
          Done
        </button>
      </AdminDialog>
    </div>
  )
}
