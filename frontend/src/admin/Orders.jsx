import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import AdminDialog, { AdminBadge, AdminHeader } from './AdminDialog.jsx'
import { adminOrders, formatINR } from '../data/menu'

const statusOptions = ['All statuses', 'Placed', 'Confirmed', 'Preparing', 'Completed', 'Cancelled']
const toneByStatus = {
  Placed: 'amber',
  Confirmed: 'blue',
  Preparing: 'amber',
  Completed: 'green',
  Cancelled: 'red',
}
const paymentTone = {
  Paid: 'green',
  Due: 'amber',
  Refunded: 'red',
}

export default function Orders() {
  const [orders, setOrders] = useState(adminOrders)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('All statuses')
  const [channel, setChannel] = useState('All channels')
  const [selectedId, setSelectedId] = useState(adminOrders[0].id)
  const [updateOpen, setUpdateOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [savedOpen, setSavedOpen] = useState(false)

  const visible = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch = `${order.id} ${order.customer}`.toLowerCase().includes(search.trim().toLowerCase())
      const matchesStatus = statusFilter === 'All statuses' || order.status === statusFilter
      const matchesChannel = channel === 'All channels' || order.channel === channel
      return matchesSearch && matchesStatus && matchesChannel
    })
  }, [orders, search, statusFilter, channel])

  const selected = orders.find((order) => order.id === selectedId) || orders[0]

  function setStatus(status) {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === selected.id
          ? {
              ...order,
              status,
              payment: status === 'Cancelled' ? 'Refunded' : order.payment,
              paymentLabel:
                status === 'Cancelled' ? 'Refunded · Sandbox online' : order.paymentLabel,
            }
          : order,
      ),
    )
    setUpdateOpen(false)
    setSavedOpen(true)
  }

  function cancelOrder() {
    setOrders((prev) =>
      prev.map((order) =>
        order.id === selected.id
          ? { ...order, status: 'Cancelled', payment: 'Refunded', paymentLabel: 'Refunded · Sandbox online' }
          : order,
      ),
    )
    setCancelOpen(false)
    setSavedOpen(true)
  }

  return (
    <div className="admin-page">
      <AdminHeader title="Order management" subtitle="Track orders and manage the service queue." />

      <section className="admin-card admin-filter-card">
        <label className="admin-field admin-field--search">
          <span>Search orders</span>
          <div className="admin-search">
            <Search size={15} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Reference or customer"
              aria-label="Search orders"
            />
          </div>
        </label>
        <label className="admin-field admin-field--sort">
          <span className="admin-sr">Channel</span>
          <div className="admin-sort">
            <select value={channel} onChange={(event) => setChannel(event.target.value)} aria-label="Filter by channel">
              <option>All channels</option>
              <option>Delivery</option>
              <option>Pickup</option>
            </select>
          </div>
        </label>
        <div className="admin-pills">
          {statusOptions.map((status) => (
            <button
              key={status}
              type="button"
              className={`admin-pill ${statusFilter === status ? 'admin-pill--active' : ''}`}
              onClick={() => setStatusFilter(status)}
            >
              {status}
            </button>
          ))}
        </div>
      </section>

      <div className="admin-orders">
        <section className="admin-card admin-orders__table">
          <div className="admin-card__head">
            <div>
              <h2>Orders</h2>
              <p>{visible.length} demo orders · 30 June 2026</p>
            </div>
          </div>
          <div className="admin-table admin-table--orders">
            <div className="admin-table__head admin-table__row--orders">
              <span>Order</span>
              <span>Customer</span>
              <span>Time</span>
              <span>Channel</span>
              <span>Status</span>
              <span>Payment</span>
              <span>Total</span>
            </div>
            {visible.map((order) => (
              <button
                type="button"
                className={`admin-table__row admin-table__row--orders admin-table__row--button ${selected.id === order.id ? 'is-selected' : ''}`}
                key={order.id}
                onClick={() => setSelectedId(order.id)}
              >
                <span className="admin-strong">#{order.id}</span>
                <span>{order.customer}</span>
                <span className="admin-muted">{order.time}</span>
                <span>{order.channel}</span>
                <span>
                  <AdminBadge tone={toneByStatus[order.status]}>{order.status}</AdminBadge>
                </span>
                <span>
                  <AdminBadge tone={paymentTone[order.payment]}>{order.payment}</AdminBadge>
                </span>
                <span className="admin-strong">{formatINR(order.total, true)}</span>
              </button>
            ))}
            {visible.length === 0 && <div className="admin-empty">No orders match these filters.</div>}
          </div>
        </section>

        <aside className="admin-card admin-order-detail">
          <div className="admin-order-detail__head">
            <h2>#{selected.id}</h2>
            <p>
              {selected.customer} · {selected.channel} · {selected.time}
            </p>
            <div className="admin-order-detail__badges">
              <AdminBadge tone={toneByStatus[selected.status]}>{selected.status}</AdminBadge>
              <AdminBadge tone={paymentTone[selected.payment]}>{selected.payment}</AdminBadge>
            </div>
          </div>
          <hr className="admin-rule" />
          <h3 className="admin-subhead">Items</h3>
          <ul className="admin-order-items">
            {selected.items.map((item) => (
              <li key={item.name}>
                <span>
                  {item.name} × {item.qty}
                </span>
                <span>{formatINR(item.price * item.qty, true)}</span>
              </li>
            ))}
          </ul>
          <div className="admin-order-items admin-order-items--fees">
            <span>Tax and delivery</span>
            <span>{formatINR(selected.fees, true)}</span>
          </div>
          <div className="admin-order-detail__total">
            <span>Total</span>
            <strong>{formatINR(selected.total, true)}</strong>
          </div>
          <hr className="admin-rule" />
          <span className="admin-label">Status update</span>
          <input className="admin-input" value={selected.status} readOnly />
          <span className="admin-label">Payment status</span>
          <input className="admin-input" value={selected.paymentLabel} readOnly />
          <div className="admin-order-detail__actions">
            <button type="button" className="admin-btn admin-btn--primary" onClick={() => setUpdateOpen(true)}>
              Update status
            </button>
            <button type="button" className="admin-btn admin-btn--danger" onClick={() => setCancelOpen(true)}>
              Cancel order
            </button>
          </div>
        </aside>
      </div>

      <AdminDialog
        open={updateOpen}
        onClose={() => setUpdateOpen(false)}
        title="Update status"
        subtitle={`Set the next fulfilment stage for #${selected.id}.`}
      >
        <label className="admin-field">
          <span>Current status</span>
          <input value={selected.status} readOnly />
        </label>
        <div className="admin-status-grid">
          {['Confirmed', 'Preparing', 'Out for delivery', 'Completed'].map((status) => (
            <button key={status} type="button" className="admin-btn admin-btn--ghost" onClick={() => setStatus(status)}>
              {status}
            </button>
          ))}
        </div>
      </AdminDialog>

      <AdminDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title={`Cancel #${selected.id}?`}
        subtitle="This stops fulfilment. Payment refunds are handled separately."
      >
        <div className="admin-dialog__actions">
          <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setCancelOpen(false)}>
            Keep order
          </button>
          <button type="button" className="admin-btn admin-btn--danger" onClick={cancelOrder}>
            Cancel in demo
          </button>
        </div>
      </AdminDialog>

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
