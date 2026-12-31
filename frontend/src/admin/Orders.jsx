import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, ClipboardList, Receipt, RefreshCw, Search, X } from 'lucide-react'
import AdminDialog, { AdminBadge, AdminHeader } from './AdminDialog.jsx'
import { cancelOrder, getAdminOrderQueue, updateOrderStatus, updatePaymentStatus } from '../api/admin.js'
import { formatINR } from '../data/menu.js'
import { useAdminPolling } from './pos/useAdminPolling.js'
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TONES,
  ORDER_TYPE_LABELS,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_TONES,
  formatOccupantTime,
  formatTime,
  orderChannelLabel,
  tableLabel,
} from './pos/format.js'

const statusFilters = [
  { value: 'ALL', label: 'All live' },
  { value: 'PLACED', label: 'Placed' },
  { value: 'CONFIRMED', label: 'Confirmed' },
  { value: 'PREPARING', label: 'Preparing' },
  { value: 'READY_GROUP', label: 'Ready' },
]

function nextStatusesFor(order) {
  if (!order) return []
  if (order.status === 'PLACED') return ['CONFIRMED']
  if (order.status === 'CONFIRMED') return ['PREPARING']
  if (order.status === 'PREPARING') {
    if (order.orderType === 'DINE_IN') return ['READY']
    if (order.orderType === 'PICKUP') return ['READY_FOR_PICKUP']
    return ['OUT_FOR_DELIVERY']
  }
  if (['READY', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'].includes(order.status)) return ['COMPLETED']
  return []
}

function nextActionLabel(status) {
  if (status === 'CONFIRMED') return 'Confirm order'
  if (status === 'PREPARING') return 'Start preparing'
  if (status === 'READY') return 'Mark ready to serve'
  if (status === 'READY_FOR_PICKUP') return 'Mark ready for pickup'
  if (status === 'OUT_FOR_DELIVERY') return 'Send out for delivery'
  if (status === 'COMPLETED') return 'Complete order'
  return status
}

const paymentTransitions = {
  PENDING: ['PAID', 'FAILED'],
  PAID: ['REFUNDED'],
  FAILED: ['PENDING'],
  REFUNDED: [],
}

const paymentActionLabels = {
  PAID: 'Mark paid',
  FAILED: 'Mark failed',
  PENDING: 'Retry payment',
  REFUNDED: 'Mark refunded',
}

function canCancel(order) {
  return Boolean(
    order &&
      !order.invoiceId &&
      ['PLACED', 'CONFIRMED', 'PREPARING'].includes(order.status),
  )
}

function invoiceBadge(order) {
  const invoice = order.invoice
  if (!invoice) {
    return order.orderType === 'DINE_IN' ? <AdminBadge tone="amber">Unbilled</AdminBadge> : null
  }
  const tone = invoice.status === 'PAID' ? 'green' : invoice.status === 'VOID' ? 'red' : 'amber'
  return <AdminBadge tone={tone}>{invoice.status === 'PAID' ? 'Bill paid' : invoice.status === 'VOID' ? 'Bill void' : 'Bill pending'}</AdminBadge>
}

export default function Orders() {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [channel, setChannel] = useState('ALL')
  const [selectedId, setSelectedId] = useState('')
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [busyKey, setBusyKey] = useState('')
  const [cancelTarget, setCancelTarget] = useState(null)
  const [cancelNote, setCancelNote] = useState('')

  const queuePoll = useAdminPolling(() => getAdminOrderQueue({ limit: 100 }), { interval: 3000 })
  const orders = useMemo(() => (Array.isArray(queuePoll.data) ? queuePoll.data : []), [queuePoll.data])

  const pendingApprovals = useMemo(
    () => orders.filter((order) => order.awaitingApproval || (order.orderType === 'DINE_IN' && order.status === 'PLACED' && order.source === 'CUSTOMER')),
    [orders],
  )
  const kitchenOrders = useMemo(
    () => orders.filter((order) => !pendingApprovals.includes(order)),
    [orders, pendingApprovals],
  )

  const counts = useMemo(() => {
    const base = { ALL: orders.length, PLACED: 0, CONFIRMED: 0, PREPARING: 0, READY_GROUP: 0 }
    orders.forEach((order) => {
      if (base[order.status] !== undefined) base[order.status] += 1
      if (['READY', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'].includes(order.status)) base.READY_GROUP += 1
    })
    return base
  }, [orders])

  const visible = useMemo(() => {
    const query = search.trim().toLowerCase()
    return orders.filter((order) => {
      const matchesSearch =
        !query ||
        [
          order.reference,
          order.customer?.name,
          order.customer?.phone,
          order.table?.number ? tableLabel(order.table.number) : '',
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
          .includes(query)
      const matchesChannel = channel === 'ALL' || order.orderType === channel
      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'READY_GROUP'
          ? ['READY', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY'].includes(order.status)
          : order.status === statusFilter)
      return matchesSearch && matchesChannel && matchesStatus
    })
  }, [orders, search, channel, statusFilter])

  const selected = visible.find((order) => order.id === selectedId) || visible[0] || null
  const primaryPayment = selected?.payments?.[0] || null
  const paymentOptions = primaryPayment ? paymentTransitions[primaryPayment.status] || [] : []

  async function runAction(key, fn, message) {
    setActionError('')
    setNotice('')
    setBusyKey(key)
    try {
      await fn()
      if (message) setNotice(message)
      await queuePoll.refresh()
    } catch (err) {
      setActionError(err.message || 'The order action failed.')
    } finally {
      setBusyKey('')
    }
  }

  async function advance(order) {
    const [next] = nextStatusesFor(order)
    if (!next) return
    await runAction(
      `status-${order.id}`,
      () => updateOrderStatus(order.id, next),
      `#${order.reference} moved to ${ORDER_STATUS_LABELS[next] || next}.`,
    )
  }

  async function confirmCancel() {
    if (!cancelTarget) return
    await runAction(
      `cancel-${cancelTarget.id}`,
      async () => {
        await cancelOrder(cancelTarget.id, cancelNote.trim() || 'Cancelled from live orders')
        setCancelTarget(null)
        setCancelNote('')
      },
      `#${cancelTarget.reference} has been cancelled.`,
    )
  }

  async function updatePayment(payment, status) {
    if (!selected) return
    await runAction(
      `payment-${payment.id}`,
      () => updatePaymentStatus(payment.id, status),
      `Payment for #${selected.reference} is now ${PAYMENT_STATUS_LABELS[status] || status}.`,
    )
  }

  return (
    <div className="admin-page">
      <AdminHeader
        title="Live orders"
        subtitle="First-in-first-out service queue across dine-in, pickup and delivery."
        action={
          <div className="pos-header-actions">
            <button
              type="button"
              className="admin-btn admin-btn--ghost"
              onClick={queuePoll.refresh}
              disabled={queuePoll.isRefreshing}
            >
              <RefreshCw size={14} /> {queuePoll.isRefreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            <Link to="/admin/order-history" className="admin-btn admin-btn--ghost">
              <ClipboardList size={14} /> Order history
            </Link>
          </div>
        }
      />

      {(queuePoll.error || actionError) && (
        <div className="admin-alert admin-alert--error">{actionError || queuePoll.error}</div>
      )}
      {notice && <div className="admin-alert admin-alert--success">{notice}</div>}

      <div className="pos-queue-summary">
        <div>
          <span>Awaiting approval</span>
          <strong>{pendingApprovals.length}</strong>
        </div>
        <div>
          <span>Kitchen queue</span>
          <strong>{kitchenOrders.length}</strong>
        </div>
        <div>
          <span>Preparing</span>
          <strong>{counts.PREPARING}</strong>
        </div>
        <div>
          <span>Ready</span>
          <strong>{counts.READY_GROUP}</strong>
        </div>
        <div className="pos-queue-summary__note">Oldest orders appear first. Live refresh every 3 seconds.</div>
      </div>

      {pendingApprovals.length > 0 && (
        <section className="admin-card" style={{ marginBottom: 18, borderColor: '#d9c48d' }}>
          <div className="admin-card__head">
            <div>
              <h2>Awaiting Approval ({pendingApprovals.length})</h2>
              <p>Customer dine-in orders waiting for staff confirmation before entering the kitchen queue.</p>
            </div>
          </div>
          <ul className="pos-detail-orders" style={{ marginTop: 8 }}>
            {pendingApprovals.map((order) => (
              <li key={order.id}>
                <div>
                  <strong>
                    #{order.reference} {order.table?.number ? `· ${tableLabel(order.table.number)}` : ''}
                  </strong>
                  <span>
                    {order.customer?.name || 'Guest'} · Customer request · {formatTime(order.createdAt)} ·{' '}
                    {(order.items || []).map((i) => `${i.name}×${i.quantity}`).join(', ')}
                  </span>
                </div>
                <div className="pos-detail-orders__end" style={{ flexWrap: 'wrap', gap: 8 }}>
                  <AdminBadge tone="amber">Awaiting Approval</AdminBadge>
                  <strong>{formatINR(order.total, true)}</strong>
                  <button
                    type="button"
                    className="admin-btn admin-btn--primary admin-btn--xs"
                    disabled={busyKey === `status-${order.id}`}
                    onClick={() => advance(order)}
                  >
                    <Check size={12} /> Accept Order
                  </button>
                  <button
                    type="button"
                    className="admin-btn admin-btn--ghost admin-btn--xs"
                    disabled={busyKey === `cancel-${order.id}`}
                    onClick={() => {
                      setCancelTarget(order)
                      setCancelNote('')
                    }}
                  >
                    <X size={12} /> Reject
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="admin-card admin-filter-card">
        <label className="admin-field">
          <span>Search queue</span>
          <div className="admin-search">
            <Search size={15} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Order, customer or table"
              aria-label="Search live orders"
            />
          </div>
        </label>
        <label className="admin-field admin-field--sort">
          <span className="admin-sr">Channel</span>
          <div className="admin-sort">
            <select value={channel} onChange={(event) => setChannel(event.target.value)} aria-label="Filter by channel">
              <option value="ALL">All channels</option>
              <option value="DINE_IN">Dine-in</option>
              <option value="PICKUP">Pickup</option>
              <option value="DELIVERY">Delivery</option>
            </select>
          </div>
        </label>
        <div className="admin-pills">
          {statusFilters.map((filter) => (
            <button
              key={filter.value}
              type="button"
              className={`admin-pill ${statusFilter === filter.value ? 'admin-pill--active' : ''}`}
              onClick={() => setStatusFilter(filter.value)}
            >
              {filter.label} ({counts[filter.value]})
            </button>
          ))}
        </div>
      </section>

      <div className="admin-orders pos-live-orders">
        <section className="admin-card admin-orders__table">
          <div className="admin-card__head">
            <div>
              <h2>FIFO queue</h2>
              <p>{queuePoll.isLoading ? 'Loading queue...' : `${visible.length} active orders`}</p>
            </div>
          </div>
          <div className="admin-table pos-queue-table">
            <div className="admin-table__head pos-queue-row">
              <span>FIFO</span>
              <span>Order</span>
              <span>Table / customer</span>
              <span>Waiting</span>
              <span>Status</span>
              <span>Bill</span>
              <span>Action</span>
            </div>
            {!queuePoll.isLoading &&
              visible.map((order) => {
                const position = orders.findIndex((entry) => entry.id === order.id) + 1
                const [next] = nextStatusesFor(order)
                const isSelected = selected?.id === order.id
                return (
                  <div
                    key={order.id}
                    className={`admin-table__row pos-queue-row pos-queue-row--button ${isSelected ? 'is-selected' : ''}`}
                  >
                    <button type="button" className="pos-queue-row__select" onClick={() => setSelectedId(order.id)}>
                      <span className="pos-queue-position">#{position}</span>
                      <span>
                        <strong>#{order.reference}</strong>
                        <small>{orderChannelLabel(order)}</small>
                      </span>
                      <span>
                        <strong>{order.table?.number ? `Table ${order.table.number}` : order.customer?.name || 'Guest'}</strong>
                        <small>{ORDER_TYPE_LABELS[order.orderType] || order.orderType} / {formatTime(order.createdAt)}</small>
                      </span>
                      <span className="pos-queue-wait">{formatOccupantTime(order.createdAt)}</span>
                      <span>
                        <AdminBadge tone={ORDER_STATUS_TONES[order.status] || 'amber'}>
                          {ORDER_STATUS_LABELS[order.status] || order.status}
                        </AdminBadge>
                      </span>
                      <span>
                        {order.invoice ? invoiceBadge(order) : primaryPaymentFor(order) ? (
                          <AdminBadge tone={PAYMENT_STATUS_TONES[primaryPaymentFor(order).status] || 'amber'}>
                            {PAYMENT_STATUS_LABELS[primaryPaymentFor(order).status] || primaryPaymentFor(order).status}
                          </AdminBadge>
                        ) : (
                          invoiceBadge(order)
                        )}
                      </span>
                    </button>
                    <button
                      type="button"
                      className="admin-btn admin-btn--primary admin-btn--xs"
                      disabled={!next || busyKey === `status-${order.id}`}
                      onClick={() => advance(order)}
                    >
                      {busyKey === `status-${order.id}` ? 'Saving...' : next ? nextActionLabel(next).replace(' order', '').replace(' to serve', '').replace(' for pickup', '') : 'Done'}
                      {next && <ArrowRight size={12} />}
                    </button>
                  </div>
                )
              })}
            {!queuePoll.isLoading && visible.length === 0 && (
              <div className="admin-empty">
                {orders.length === 0 ? 'The live queue is clear.' : 'No active orders match these filters.'}
              </div>
            )}
          </div>
        </section>

        <aside className="admin-card admin-order-detail">
          {!selected ? (
            <div className="admin-empty">
              {queuePoll.isLoading ? 'Loading queue...' : 'Select an active order to see its details.'}
            </div>
          ) : (
            <>
              <div className="admin-order-detail__head">
                <h2>#{selected.reference}</h2>
                <p>
                  {orderChannelLabel(selected)} / {formatTime(selected.createdAt)}
                </p>
                <div className="admin-order-detail__badges">
                  <AdminBadge tone={ORDER_STATUS_TONES[selected.status] || 'amber'}>
                    {ORDER_STATUS_LABELS[selected.status] || selected.status}
                  </AdminBadge>
                  {invoiceBadge(selected)}
                  {selected.table && <AdminBadge tone="blue">Table {selected.table.number}</AdminBadge>}
                </div>
              </div>
              <hr className="admin-rule" />
              <h3 className="admin-subhead">Items</h3>
              <ul className="admin-order-items pos-order-items">
                {(selected.items || []).map((item) => (
                  <li key={item.id}>
                    <div>
                      <span>
                        {item.variantName ? `${item.name} (${item.variantName})` : item.name} x {item.quantity}
                      </span>
                      {item.addOns?.length > 0 && (
                        <small>+ {item.addOns.map((addOn) => addOn.name).join(', ')}</small>
                      )}
                      {item.instructions && <small>Note: {item.instructions}</small>}
                    </div>
                    <span>{formatINR(item.lineTotal, true)}</span>
                  </li>
                ))}
              </ul>
              <div className="admin-order-items admin-order-items--fees">
                <span>Tax{selected.deliveryFee ? ' and delivery' : ''}</span>
                <span>{formatINR((selected.taxAmount || 0) + (selected.deliveryFee || 0), true)}</span>
              </div>
              <div className="admin-order-detail__total">
                <span>Total</span>
                <strong>{formatINR(selected.total, true)}</strong>
              </div>

              {selected.notes && (
                <>
                  <hr className="admin-rule" />
                  <h3 className="admin-subhead">Order note</h3>
                  <p className="admin-hint">{selected.notes}</p>
                </>
              )}

              <hr className="admin-rule" />
              <div className="pos-detail-status-actions">
                {nextStatusesFor(selected).map((status) => (
                  <button
                    key={status}
                    type="button"
                    className="admin-btn admin-btn--primary"
                    disabled={busyKey === `status-${selected.id}`}
                    onClick={() => runAction(`status-${selected.id}`, () => updateOrderStatus(selected.id, status), `#${selected.reference} moved to ${ORDER_STATUS_LABELS[status] || status}.`)}
                  >
                    {nextActionLabel(status)}
                  </button>
                ))}
                {canCancel(selected) && (
                  <button
                    type="button"
                    className="admin-btn admin-btn--danger"
                    onClick={() => {
                      setCancelNote('')
                      setCancelTarget(selected)
                    }}
                  >
                    <X size={13} /> Cancel
                  </button>
                )}
              </div>

              {selected.orderType === 'DINE_IN' && selected.invoice && (
                <Link to={`/admin/billing?invoiceId=${selected.invoice.id}`} className="admin-btn admin-btn--ghost pos-detail-bill-link">
                  <Receipt size={14} /> Open {selected.invoice.invoiceNumber}
                </Link>
              )}

              {selected.invoiceId && selected.orderType === 'DINE_IN' && (
                <p className="admin-hint">Billed dine-in orders must be voided from Billing before cancellation.</p>
              )}

              {primaryPayment && (
                <>
                  <hr className="admin-rule" />
                  <h3 className="admin-subhead">Payment</h3>
                  <div className="pos-payment-row">
                    <div>
                      <strong>{PAYMENT_METHOD_LABELS[primaryPayment.method] || primaryPayment.method}</strong>
                      <span>{formatINR(primaryPayment.amount, true)}</span>
                    </div>
                    <AdminBadge tone={PAYMENT_STATUS_TONES[primaryPayment.status] || 'amber'}>
                      {PAYMENT_STATUS_LABELS[primaryPayment.status] || primaryPayment.status}
                    </AdminBadge>
                  </div>
                  {paymentOptions.length > 0 && (
                    <div className="pos-payment-actions">
                      {paymentOptions.map((status) => (
                        <button
                          key={status}
                          type="button"
                          className="admin-btn admin-btn--ghost admin-btn--xs"
                          disabled={busyKey === `payment-${primaryPayment.id}`}
                          onClick={() => updatePayment(primaryPayment, status)}
                        >
                          {paymentActionLabels[status] || status}
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </aside>
      </div>

      <AdminDialog
        open={Boolean(cancelTarget)}
        onClose={() => setCancelTarget(null)}
        title={cancelTarget ? `Cancel #${cancelTarget.reference}?` : 'Cancel order?'}
        subtitle="This stops fulfilment. It does not process any refund."
      >
        <div className="admin-form">
          <label className="admin-field">
            <span>Reason (optional)</span>
            <input
              value={cancelNote}
              onChange={(event) => setCancelNote(event.target.value)}
              placeholder="Guest changed their mind..."
              maxLength={300}
            />
          </label>
          <div className="admin-dialog__actions">
            <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setCancelTarget(null)} disabled={Boolean(busyKey)}>
              Keep order
            </button>
            <button
              type="button"
              className="admin-btn admin-btn--danger"
              onClick={confirmCancel}
              disabled={Boolean(busyKey)}
            >
              {busyKey ? 'Cancelling...' : 'Cancel order'}
            </button>
          </div>
        </div>
      </AdminDialog>
    </div>
  )
}

function primaryPaymentFor(order) {
  return order.payments?.[0] || null
}
