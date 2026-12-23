import { useCallback, useEffect, useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import AdminDialog, { AdminBadge, AdminHeader } from './AdminDialog.jsx'
import { cancelOrder, listAdminOrders, updateOrderStatus, updatePaymentStatus } from '../api/admin'
import { formatINR } from '../data/menu'

const statusOptions = [
  { value: 'ALL', label: 'All statuses' },
  { value: 'PLACED', label: 'Placed' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PREPARING', label: 'Preparing' },
  { value: 'READY_FOR_PICKUP', label: 'Ready' },
  { value: 'OUT_FOR_DELIVERY', label: 'Out for delivery' },
  { value: 'COMPLETED', label: 'Completed' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

const statusLabel = {
  PLACED: 'Placed',
  CONFIRMED: 'Confirmed',
  PREPARING: 'Preparing',
  READY_FOR_PICKUP: 'Ready for pickup',
  OUT_FOR_DELIVERY: 'Out for delivery',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
}

const toneByStatus = {
  PLACED: 'amber',
  CONFIRMED: 'blue',
  PREPARING: 'amber',
  READY_FOR_PICKUP: 'green',
  OUT_FOR_DELIVERY: 'blue',
  COMPLETED: 'green',
  CANCELLED: 'red',
}

const paymentLabel = {
  PENDING: 'Due',
  PAID: 'Paid',
  FAILED: 'Failed',
  REFUNDED: 'Refunded',
}

const paymentTone = {
  PAID: 'green',
  PENDING: 'amber',
  FAILED: 'red',
  REFUNDED: 'red',
}

const paymentTransitions = {
  PENDING: ['PAID', 'FAILED'],
  PAID: ['REFUNDED'],
  FAILED: ['PENDING'],
  REFUNDED: [],
}

const paymentActionLabel = {
  PENDING: 'Retry payment',
  PAID: 'Mark as paid',
  FAILED: 'Mark as failed',
  REFUNDED: 'Mark as refunded',
}

function nextPaymentStatusesFor(payment) {
  return payment ? paymentTransitions[payment.status] || [] : []
}

function paymentMethodLabel(method) {
  return method === 'SANDBOX_ONLINE' ? 'Sandbox online' : 'Cash on delivery'
}

function nextStatusesFor(order) {
  if (!order) return []
  switch (order.status) {
    case 'PLACED':
      return ['CONFIRMED']
    case 'CONFIRMED':
      return ['PREPARING']
    case 'PREPARING':
      return [order.orderType === 'PICKUP' ? 'READY_FOR_PICKUP' : 'OUT_FOR_DELIVERY']
    case 'READY_FOR_PICKUP':
    case 'OUT_FOR_DELIVERY':
      return ['COMPLETED']
    default:
      return []
  }
}

function canCancelOrder(order) {
  return Boolean(order && ['PLACED', 'CONFIRMED', 'PREPARING'].includes(order.status))
}

function formatTime(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  } catch {
    return ''
  }
}

export default function Orders() {
  const [orders, setOrders] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [channel, setChannel] = useState('ALL')
  const [selectedId, setSelectedId] = useState('')
  const [updateOpen, setUpdateOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [paymentOpen, setPaymentOpen] = useState(false)
  const [actionError, setActionError] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [savedMessage, setSavedMessage] = useState('')

  const loadOrders = useCallback(async () => {
    try {
      setIsLoading(true)
      setError('')
      const data = await listAdminOrders({ limit: 50 })
      const list = Array.isArray(data) ? data : data?.items || []
      setOrders(list)
      setSelectedId((prev) => (prev && list.some((o) => o.id === prev) ? prev : list[0]?.id || ''))
    } catch (err) {
      setError(err.message || 'Failed to load orders.')
    } finally {
      setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase()
    return orders.filter((order) => {
      const matchesSearch =
        !query ||
        `${order.reference} ${order.customer?.name || ''} ${order.customer?.phone || ''}`
          .toLowerCase()
          .includes(query)
      const matchesStatus = statusFilter === 'ALL' || order.status === statusFilter
      const matchesChannel = channel === 'ALL' || order.orderType === channel
      return matchesSearch && matchesStatus && matchesChannel
    })
  }, [orders, search, statusFilter, channel])

  const selected = orders.find((order) => order.id === selectedId) || visible[0] || null
  const primaryPayment = selected?.payments?.[0] || null
  const nextStatuses = nextStatusesFor(selected)
  const nextPaymentStatuses = nextPaymentStatusesFor(primaryPayment)

  async function handleUpdateStatus(nextStatus) {
    if (!selected) return
    setActionError('')
    setIsSaving(true)
    try {
      const updated = await updateOrderStatus(selected.id, nextStatus)
      setOrders((prev) => prev.map((order) => (order.id === updated.id ? updated : order)))
      setUpdateOpen(false)
      setSavedMessage(`Order #${updated.reference} is now ${statusLabel[updated.status] || updated.status}.`)
    } catch (err) {
      setActionError(err.message || 'Failed to update status.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleUpdatePayment(nextStatus) {
    if (!selected || !primaryPayment) return
    setActionError('')
    setIsSaving(true)
    try {
      const updatedPayment = await updatePaymentStatus(primaryPayment.id, nextStatus)
      setOrders((prev) =>
        prev.map((order) =>
          order.id === selected.id
            ? {
                ...order,
                payments: (order.payments || []).map((payment) =>
                  payment.id === updatedPayment.id ? updatedPayment : payment,
                ),
              }
            : order,
        ),
      )
      setPaymentOpen(false)
      setSavedMessage(
        `Payment for order #${selected.reference} is now ${paymentLabel[updatedPayment.status] || updatedPayment.status}.`,
      )
    } catch (err) {
      setActionError(err.message || 'Failed to update payment status.')
    } finally {
      setIsSaving(false)
    }
  }

  async function handleCancelOrder() {
    if (!selected) return
    setActionError('')
    setIsSaving(true)
    try {
      const updated = await cancelOrder(selected.id, 'Cancelled from admin dashboard')
      setOrders((prev) => prev.map((order) => (order.id === updated.id ? updated : order)))
      setCancelOpen(false)
      setSavedMessage(`Order #${updated.reference} has been cancelled.`)
    } catch (err) {
      setActionError(err.message || 'Failed to cancel order.')
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <div className="admin-page">
      <AdminHeader title="Order management" subtitle="Track orders and manage the service queue." />

      {error && <div className="admin-alert admin-alert--error">{error}</div>}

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
              <option value="ALL">All channels</option>
              <option value="DELIVERY">Delivery</option>
              <option value="PICKUP">Pickup</option>
            </select>
          </div>
        </label>
        <div className="admin-pills">
          {statusOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              className={`admin-pill ${statusFilter === opt.value ? 'admin-pill--active' : ''}`}
              onClick={() => setStatusFilter(opt.value)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </section>

      <div className="admin-orders">
        <section className="admin-card admin-orders__table">
          <div className="admin-card__head">
            <div>
              <h2>Orders</h2>
              <p>{isLoading ? 'Loading…' : `${visible.length} orders`}</p>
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
            {!isLoading &&
              visible.map((order) => {
                const pay = order.payments?.[0]
                const payStatus = pay?.status || 'PENDING'
                return (
                  <button
                    type="button"
                    className={`admin-table__row admin-table__row--orders admin-table__row--button ${selected?.id === order.id ? 'is-selected' : ''}`}
                    key={order.id}
                    onClick={() => setSelectedId(order.id)}
                  >
                    <span className="admin-strong">#{order.reference}</span>
                    <span>{order.customer?.name || 'Guest'}</span>
                    <span className="admin-muted">{formatTime(order.createdAt)}</span>
                    <span>{order.orderType === 'PICKUP' ? 'Pickup' : 'Delivery'}</span>
                    <span>
                      <AdminBadge tone={toneByStatus[order.status] || 'amber'}>
                        {statusLabel[order.status] || order.status}
                      </AdminBadge>
                    </span>
                    <span>
                      <AdminBadge tone={paymentTone[payStatus] || 'amber'}>
                        {paymentLabel[payStatus] || payStatus}
                      </AdminBadge>
                    </span>
                    <span className="admin-strong">{formatINR(order.total, true)}</span>
                  </button>
                )
              })}
            {!isLoading && visible.length === 0 && <div className="admin-empty">No orders match these filters.</div>}
          </div>
        </section>

        <aside className="admin-card admin-order-detail">
          {!selected ? (
            <div className="admin-empty">{isLoading ? 'Loading…' : 'Select an order to view details.'}</div>
          ) : (
            <>
              <div className="admin-order-detail__head">
                <h2>#{selected.reference}</h2>
                <p>
                  {selected.customer?.name || 'Guest'} · {selected.orderType === 'PICKUP' ? 'Pickup' : 'Delivery'} ·{' '}
                  {formatTime(selected.createdAt)}
                </p>
                <div className="admin-order-detail__badges">
                  <AdminBadge tone={toneByStatus[selected.status] || 'amber'}>
                    {statusLabel[selected.status] || selected.status}
                  </AdminBadge>
                  <AdminBadge tone={paymentTone[primaryPayment?.status || 'PENDING'] || 'amber'}>
                    {paymentLabel[primaryPayment?.status || 'PENDING'] || 'Due'}
                  </AdminBadge>
                </div>
              </div>
              <hr className="admin-rule" />
              <h3 className="admin-subhead">Items</h3>
              <ul className="admin-order-items">
                {(selected.items || []).map((item) => (
                  <li key={item.id}>
                    <span>
                      {item.variantName ? `${item.name} (${item.variantName})` : item.name} × {item.quantity}
                    </span>
                    <span>{formatINR(item.lineTotal, true)}</span>
                  </li>
                ))}
              </ul>
              <div className="admin-order-items admin-order-items--fees">
                <span>Tax and delivery</span>
                <span>{formatINR((selected.taxAmount || 0) + (selected.deliveryFee || 0), true)}</span>
              </div>
              <div className="admin-order-detail__total">
                <span>Total</span>
                <strong>{formatINR(selected.total, true)}</strong>
              </div>
              <hr className="admin-rule" />
              <span className="admin-label">Status update</span>
              <input className="admin-input" value={statusLabel[selected.status] || selected.status} readOnly />
              <span className="admin-label">Payment status</span>
              <input
                className="admin-input"
                value={`${paymentLabel[primaryPayment?.status || 'PENDING'] || 'Due'} · ${paymentMethodLabel(
                  primaryPayment?.method,
                )}`}
                readOnly
              />
              <div className="admin-order-detail__actions">
                <button
                  type="button"
                  className="admin-btn admin-btn--primary"
                  disabled={nextStatuses.length === 0}
                  onClick={() => {
                    setActionError('')
                    setUpdateOpen(true)
                  }}
                >
                  Update status
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn--danger"
                  disabled={!canCancelOrder(selected)}
                  onClick={() => {
                    setActionError('')
                    setCancelOpen(true)
                  }}
                >
                  Cancel order
                </button>
              </div>
              <div className="admin-order-detail__actions admin-order-detail__actions--payment">
                <button
                  type="button"
                  className="admin-btn admin-btn--ghost"
                  disabled={nextPaymentStatuses.length === 0}
                  onClick={() => {
                    setActionError('')
                    setPaymentOpen(true)
                  }}
                >
                  Update payment
                </button>
              </div>
            </>
          )}
        </aside>
      </div>

      <AdminDialog
        open={updateOpen}
        onClose={() => setUpdateOpen(false)}
        title="Update status"
        subtitle={selected ? `Set the next fulfilment stage for #${selected.reference}.` : ''}
      >
        {actionError && <div className="admin-alert admin-alert--error">{actionError}</div>}
        <label className="admin-field">
          <span>Current status</span>
          <input value={selected ? statusLabel[selected.status] || selected.status : ''} readOnly />
        </label>
        <div className="admin-status-grid">
          {nextStatuses.map((status) => (
            <button
              key={status}
              type="button"
              className="admin-btn admin-btn--ghost"
              disabled={isSaving}
              onClick={() => handleUpdateStatus(status)}
            >
              {statusLabel[status] || status}
            </button>
          ))}
        </div>
      </AdminDialog>

      <AdminDialog
        open={paymentOpen}
        onClose={() => setPaymentOpen(false)}
        title="Update payment"
        subtitle={selected ? `Set the payment status for #${selected.reference}.` : ''}
      >
        {actionError && <div className="admin-alert admin-alert--error">{actionError}</div>}
        <label className="admin-field">
          <span>Current payment status</span>
          <input
            value={
              primaryPayment
                ? `${paymentLabel[primaryPayment.status] || primaryPayment.status} · ${paymentMethodLabel(
                    primaryPayment.method,
                  )}`
                : ''
            }
            readOnly
          />
        </label>
        <div className="admin-status-grid">
          {nextPaymentStatuses.map((status) => (
            <button
              key={status}
              type="button"
              className="admin-btn admin-btn--ghost"
              disabled={isSaving}
              onClick={() => handleUpdatePayment(status)}
            >
              {paymentActionLabel[status] || status}
            </button>
          ))}
        </div>
      </AdminDialog>

      <AdminDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        title={selected ? `Cancel #${selected.reference}?` : 'Cancel order?'}
        subtitle="This stops fulfilment. Payment refunds are handled separately."
      >
        {actionError && <div className="admin-alert admin-alert--error">{actionError}</div>}
        <div className="admin-dialog__actions">
          <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setCancelOpen(false)} disabled={isSaving}>
            Keep order
          </button>
          <button type="button" className="admin-btn admin-btn--danger" onClick={handleCancelOrder} disabled={isSaving}>
            {isSaving ? 'Cancelling…' : 'Cancel order'}
          </button>
        </div>
      </AdminDialog>

      <AdminDialog
        open={Boolean(savedMessage)}
        onClose={() => setSavedMessage('')}
        title="Changes saved"
        subtitle={savedMessage}
      >
        <button type="button" className="admin-btn admin-btn--primary" onClick={() => setSavedMessage('')}>
          Done
        </button>
      </AdminDialog>
    </div>
  )
}
