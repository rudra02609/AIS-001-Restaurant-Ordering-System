import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { RefreshCw, Search } from 'lucide-react'
import { AdminBadge, AdminHeader } from './AdminDialog.jsx'
import { listAdminOrders } from '../api/admin.js'
import { formatINR } from '../data/menu.js'
import { useAdminPolling } from './pos/useAdminPolling.js'
import {
  INVOICE_STATUS_LABELS,
  ORDER_STATUS_LABELS,
  ORDER_STATUS_TONES,
  PAYMENT_METHOD_LABELS,
  PAYMENT_STATUS_LABELS,
  PAYMENT_STATUS_TONES,
  formatDateTime,
  orderChannelLabel,
} from './pos/format.js'

const statusOptions = ['ALL', 'PLACED', 'CONFIRMED', 'PREPARING', 'READY', 'READY_FOR_PICKUP', 'OUT_FOR_DELIVERY', 'COMPLETED', 'CANCELLED']

function toApiDate(value, endOfDay = false) {
  if (!value) return undefined
  const date = new Date(`${value}T${endOfDay ? '23:59:59' : '00:00:00'}`)
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString()
}

function paymentCell(order) {
  if (order.invoice) {
    const tone = order.invoice.status === 'PAID' ? 'green' : order.invoice.status === 'VOID' ? 'red' : 'amber'
    return <AdminBadge tone={tone}>{INVOICE_STATUS_LABELS[order.invoice.status] || order.invoice.status}</AdminBadge>
  }
  const payment = order.payments?.[0]
  if (!payment) return <AdminBadge tone="amber">Due</AdminBadge>
  return (
    <AdminBadge tone={PAYMENT_STATUS_TONES[payment.status] || 'amber'}>
      {PAYMENT_STATUS_LABELS[payment.status] || payment.status}
    </AdminBadge>
  )
}

export default function OrderHistory() {
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('ALL')
  const [channel, setChannel] = useState('ALL')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [selectedId, setSelectedId] = useState('')

  const filterKey = useMemo(
    () => [search, status, channel, from, to].join('|'),
    [search, status, channel, from, to],
  )

  const historyPoll = useAdminPolling(
    () =>
      listAdminOrders({
        limit: 100,
        search: search.trim() || undefined,
        status: status === 'ALL' ? undefined : status,
        orderType: channel === 'ALL' ? undefined : channel,
        from: toApiDate(from),
        to: toApiDate(to, true),
      }),
    { interval: 8000, reloadKey: filterKey },
  )

  const orders = useMemo(
    () => (Array.isArray(historyPoll.data) ? historyPoll.data : historyPoll.data?.items || []),
    [historyPoll.data],
  )
  const selected = orders.find((order) => order.id === selectedId) || orders[0] || null

  function resetFilters() {
    setSearch('')
    setStatus('ALL')
    setChannel('ALL')
    setFrom('')
    setTo('')
  }

  return (
    <div className="admin-page">
      <AdminHeader
        title="Order history"
        subtitle="Search completed and past transactions across every channel."
        action={
          <div className="pos-header-actions">
            <button
              type="button"
              className="admin-btn admin-btn--ghost"
              onClick={historyPoll.refresh}
              disabled={historyPoll.isRefreshing}
            >
              <RefreshCw size={14} /> {historyPoll.isRefreshing ? 'Refreshing...' : 'Refresh'}
            </button>
            <Link to="/admin/orders" className="admin-btn admin-btn--primary">
              Live queue
            </Link>
          </div>
        }
      />

      {historyPoll.error && (
        <div className="admin-alert admin-alert--error">{historyPoll.error}</div>
      )}

      <section className="admin-card pos-history-filters">
        <label className="admin-field pos-history-filters__search">
          <span>Search history</span>
          <div className="admin-search">
            <Search size={15} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Order, customer, phone or table"
              aria-label="Search order history"
            />
          </div>
        </label>
        <label className="admin-field">
          <span>Status</span>
          <select value={status} onChange={(event) => setStatus(event.target.value)}>
            {statusOptions.map((option) => (
              <option key={option} value={option}>
                {option === 'ALL' ? 'All statuses' : ORDER_STATUS_LABELS[option] || option}
              </option>
            ))}
          </select>
        </label>
        <label className="admin-field">
          <span>Channel</span>
          <select value={channel} onChange={(event) => setChannel(event.target.value)}>
            <option value="ALL">All channels</option>
            <option value="DINE_IN">Dine-in</option>
            <option value="PICKUP">Pickup</option>
            <option value="DELIVERY">Delivery</option>
          </select>
        </label>
        <label className="admin-field">
          <span>From date</span>
          <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} />
        </label>
        <label className="admin-field">
          <span>To date</span>
          <input type="date" value={to} onChange={(event) => setTo(event.target.value)} />
        </label>
        <button type="button" className="admin-btn admin-btn--ghost" onClick={resetFilters}>
          Clear filters
        </button>
      </section>

      <div className="admin-orders pos-history-layout">
        <section className="admin-card admin-orders__table">
          <div className="admin-card__head">
            <div>
              <h2>Transactions</h2>
              <p>
                {historyPoll.isLoading
                  ? 'Loading order history...'
                  : `${orders.length} order${orders.length === 1 ? '' : 's'} in this view`}
              </p>
            </div>
          </div>
          <div className="admin-table pos-history-table">
            <div className="admin-table__head pos-history-row">
              <span>Order</span>
              <span>Date</span>
              <span>Channel</span>
              <span>Customer</span>
              <span>Status</span>
              <span>Payment</span>
              <span>Total</span>
            </div>
            {!historyPoll.isLoading &&
              orders.map((order) => (
                <button
                  key={order.id}
                  type="button"
                  className={`admin-table__row admin-table__row--button pos-history-row ${selected?.id === order.id ? 'is-selected' : ''}`}
                  onClick={() => setSelectedId(order.id)}
                >
                  <strong>#{order.reference}</strong>
                  <span className="admin-muted">{formatDateTime(order.createdAt)}</span>
                  <span>{orderChannelLabel(order)}</span>
                  <span>{order.customer?.name || 'Guest'}</span>
                  <span>
                    <AdminBadge tone={ORDER_STATUS_TONES[order.status] || 'amber'}>
                      {ORDER_STATUS_LABELS[order.status] || order.status}
                    </AdminBadge>
                  </span>
                  <span>{paymentCell(order)}</span>
                  <strong>{formatINR(order.total, true)}</strong>
                </button>
              ))}
            {!historyPoll.isLoading && orders.length === 0 && (
              <div className="admin-empty">No orders match these filters.</div>
            )}
          </div>
        </section>

        <aside className="admin-card admin-order-detail">
          {!selected ? (
            <div className="admin-empty">
              {historyPoll.isLoading ? 'Loading order history...' : 'Select an order to view its receipt.'}
            </div>
          ) : (
            <>
              <div className="admin-order-detail__head">
                <h2>#{selected.reference}</h2>
                <p>
                  {formatDateTime(selected.createdAt)} / {orderChannelLabel(selected)}
                </p>
                <div className="admin-order-detail__badges">
                  <AdminBadge tone={ORDER_STATUS_TONES[selected.status] || 'amber'}>
                    {ORDER_STATUS_LABELS[selected.status] || selected.status}
                  </AdminBadge>
                  {paymentCell(selected)}
                  {selected.table && <AdminBadge tone="blue">Table {selected.table.number}</AdminBadge>}
                </div>
              </div>
              <hr className="admin-rule" />
              <div className="pos-history-customer">
                <div>
                  <span>Customer</span>
                  <strong>{selected.customer?.name || 'Guest'}</strong>
                </div>
                <div>
                  <span>Phone</span>
                  <strong>{selected.customer?.phone || '-'}</strong>
                </div>
                {selected.deliveryAddress && (
                  <div>
                    <span>Delivery address</span>
                    <strong>{selected.deliveryAddress}</strong>
                  </div>
                )}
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
                  <h3 className="admin-subhead">Notes</h3>
                  <p className="admin-hint">{selected.notes}</p>
                </>
              )}

              {selected.payments?.length > 0 && (
                <>
                  <hr className="admin-rule" />
                  <h3 className="admin-subhead">Payments</h3>
                  <ul className="pos-history-payments">
                    {selected.payments.map((payment) => (
                      <li key={payment.id}>
                        <div>
                          <strong>{PAYMENT_METHOD_LABELS[payment.method] || payment.method}</strong>
                          <span>{formatDateTime(payment.paidAt || payment.createdAt)}</span>
                        </div>
                        <div>
                          <AdminBadge tone={PAYMENT_STATUS_TONES[payment.status] || 'amber'}>
                            {PAYMENT_STATUS_LABELS[payment.status] || payment.status}
                          </AdminBadge>
                          <strong>{formatINR(payment.amount, true)}</strong>
                        </div>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {selected.invoice && (
                <>
                  <hr className="admin-rule" />
                  <div className="pos-history-invoice-link">
                    <div>
                      <span>Invoice</span>
                      <strong>{selected.invoice.invoiceNumber}</strong>
                    </div>
                    <Link to={`/admin/billing?invoiceId=${selected.invoice.id}`} className="admin-btn admin-btn--ghost admin-btn--xs">
                      View bill
                    </Link>
                  </div>
                </>
              )}

              {selected.statusHistory?.length > 0 && (
                <>
                  <hr className="admin-rule" />
                  <h3 className="admin-subhead">Status timeline</h3>
                  <ul className="pos-history-timeline">
                    {selected.statusHistory.map((entry, index) => (
                      <li key={`${entry.status}-${entry.createdAt}-${index}`}>
                        <span>{ORDER_STATUS_LABELS[entry.status] || entry.status}</span>
                        <small>{formatDateTime(entry.createdAt)}</small>
                      </li>
                    ))}
                  </ul>
                </>
              )}

              {selected.orderType === 'DINE_IN' && selected.table && (
                <Link to="/admin/tables" className="admin-btn admin-btn--ghost pos-detail-bill-link">
                  Open tables
                </Link>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  )
}
