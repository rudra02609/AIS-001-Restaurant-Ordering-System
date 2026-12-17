import { useState } from 'react'
import AdminDialog, { AdminHeader } from './AdminDialog.jsx'
import { defaultSettings } from '../data/menu'

export default function Settings() {
  const [form, setForm] = useState(defaultSettings)
  const [savedOpen, setSavedOpen] = useState(false)

  function update(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }))
  }

  return (
    <div className="admin-page">
      <AdminHeader
        title="Restaurant settings"
        subtitle="Manage AANGAN’s contact information, hours and payment methods."
        action={
          <button type="button" className="admin-btn admin-btn--primary" onClick={() => setSavedOpen(true)}>
            Save changes
          </button>
        }
      />

      <div className="admin-settings">
        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2>Restaurant profile</h2>
              <p>Fictional business details for the prototype.</p>
            </div>
          </div>
          <div className="admin-profile">
            <span className="admin-avatar">S&amp;S</span>
            <button type="button" className="admin-btn admin-btn--ghost admin-btn--xs" onClick={() => setSavedOpen(true)}>
              Change logo
            </button>
          </div>
          <div className="admin-form">
            <label className="admin-field">
              <span>Restaurant name</span>
              <input value={form.restaurantName} onChange={(event) => update('restaurantName', event.target.value)} />
            </label>
            <label className="admin-field">
              <span>Contact phone</span>
              <input value={form.phone} onChange={(event) => update('phone', event.target.value)} />
              <small>Demo phone number</small>
            </label>
            <label className="admin-field">
              <span>Email</span>
              <input value={form.email} onChange={(event) => update('email', event.target.value)} />
            </label>
            <label className="admin-field">
              <span>Address</span>
              <input value={form.address} onChange={(event) => update('address', event.target.value)} />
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
              <span>Tuesday–Sunday</span>
              <input value={form.hoursWeek} onChange={(event) => update('hoursWeek', event.target.value)} />
            </label>
            <label className="admin-field">
              <span>Monday</span>
              <input value={form.hoursMonday} onChange={(event) => update('hoursMonday', event.target.value)} />
            </label>
            <label className="admin-field">
              <span>Delivery</span>
              <input value={form.delivery} onChange={(event) => update('delivery', event.target.value)} />
            </label>
            <label className="admin-field">
              <span>Pickup</span>
              <input value={form.pickup} onChange={(event) => update('pickup', event.target.value)} />
            </label>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2>Taxes and fees</h2>
              <p>Displayed before checkout.</p>
            </div>
          </div>
          <div className="admin-form">
            <label className="admin-field">
              <span>Tax rate</span>
              <input value={form.taxRate} onChange={(event) => update('taxRate', event.target.value)} />
            </label>
            <label className="admin-field">
              <span>Delivery charge</span>
              <input value={form.deliveryCharge} onChange={(event) => update('deliveryCharge', event.target.value)} />
            </label>
            <label className="admin-field">
              <span>Minimum order</span>
              <input value={form.minimumOrder} onChange={(event) => update('minimumOrder', event.target.value)} />
            </label>
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2>Payment methods</h2>
              <p>No real payments are collected.</p>
            </div>
            <span className="admin-tag">DEMO MODE</span>
          </div>
          <div className="admin-form">
            <label className="admin-field">
              <span>Cash on Delivery</span>
              <input value={form.cod} onChange={(event) => update('cod', event.target.value)} />
            </label>
            <label className="admin-field">
              <span>Sandbox online payment</span>
              <input value={form.online} onChange={(event) => update('online', event.target.value)} />
            </label>
          </div>
        </section>
      </div>

      <AdminDialog
        open={savedOpen}
        onClose={() => setSavedOpen(false)}
        title="Changes saved"
        subtitle="Your updates were accepted in this demo. No restaurant records or payments were changed."
      >
        <button type="button" className="admin-btn admin-btn--primary" onClick={() => setSavedOpen(false)}>
          Done
        </button>
      </AdminDialog>
    </div>
  )
}
