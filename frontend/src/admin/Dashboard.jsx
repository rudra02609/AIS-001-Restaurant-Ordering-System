import { Link } from 'react-router-dom'
import { ArrowUpRight, Clock, IndianRupee, Layers, ShoppingBag, Table2, UtensilsCrossed } from 'lucide-react'
import { AdminBadge, AdminHeader } from './AdminDialog.jsx'
import { getAnalyticsOverview, getPopularItems } from '../api/admin.js'
import { formatINR } from '../data/menu.js'
import { useAdminPolling } from './pos/useAdminPolling.js'
import { ORDER_STATUS_LABELS, ORDER_STATUS_TONES, ORDER_TYPE_LABELS } from './pos/format.js'

export default function Dashboard() {
  const dashboardPoll = useAdminPolling(
    async () => {
      const [overviewData, popularData] = await Promise.all([
        getAnalyticsOverview(),
        getPopularItems({ limit: 4 }),
      ])
      const maxQty = Math.max(...(popularData || []).map((item) => item.quantitySold || 0), 1)
      return {
        overview: overviewData,
        popularItems: (popularData || []).map((item) => ({
          ...item,
          share: Math.round(((item.quantitySold || 0) / maxQty) * 100),
        })),
      }
    },
    { interval: 5000 },
  )

  const overview = dashboardPoll.data?.overview || null
  const popularItems = dashboardPoll.data?.popularItems || []
  const menuStats = overview?.menuStats || {}
  const tableStats = overview?.tableStats || {}
  const breakdown = overview?.orderTypeBreakdown || {}
  const recentOrders = (overview?.recentOrders || []).slice(0, 6)
  const unavailableTables = Math.max(
    0,
    Number(tableStats.total || 0) -
      Number(tableStats.available || 0) -
      Number(tableStats.occupied || 0) -
      Number(tableStats.billPending || 0),
  )

  const stats = [
    {
      label: "Today's revenue",
      value: formatINR(overview?.todayRevenue ?? 0, true),
      note: `${formatINR(overview?.recordedRevenue ?? 0, true)} recorded overall`,
      icon: IndianRupee,
    },
    {
      label: 'Active orders',
      value: String(overview?.activeOrders ?? overview?.pendingOrders ?? 0),
      note: `${overview?.ordersToday ?? 0} orders today / ${overview?.completedToday ?? 0} completed today`,
      icon: Clock,
    },
    {
      label: 'Tables available',
      value: `${tableStats.available ?? overview?.availableTables ?? 0} / ${tableStats.total ?? overview?.totalTables ?? 0}`,
      note: `${tableStats.occupied ?? 0} occupied / ${tableStats.billPending ?? 0} bill pending`,
      icon: Table2,
    },
    {
      label: 'Dine-in orders today',
      value: String(breakdown.dineIn ?? 0),
      note: `${breakdown.pickup ?? 0} pickup / ${breakdown.delivery ?? 0} delivery`,
      icon: ShoppingBag,
    },
    {
      label: 'Dishes',
      value: String(menuStats.totalItems ?? 0),
      note: `${menuStats.availableItems ?? 0} available`,
      icon: UtensilsCrossed,
    },
    {
      label: 'Categories',
      value: String(menuStats.totalCategories ?? 0),
      note: `${menuStats.hiddenItems ?? 0} hidden dishes`,
      icon: Layers,
    },
  ]

  if (dashboardPoll.isLoading && !dashboardPoll.data) {
    return (
      <div className="admin-page">
        <AdminHeader title="Dashboard" subtitle="Loading service overview..." />
      </div>
    )
  }

  return (
    <div className="admin-page">
      <AdminHeader
        title="Dashboard"
        subtitle="Live view of the floor, kitchen queue and today's billing."
        action={
          <div className="pos-header-actions">
            <Link to="/admin/tables" className="admin-btn admin-btn--ghost">
              Open tables
            </Link>
            <Link to="/admin/orders" className="admin-btn admin-btn--primary">
              Live orders
            </Link>
          </div>
        }
      />

      {dashboardPoll.error && <div className="admin-alert admin-alert--error">{dashboardPoll.error}</div>}

      <div className="admin-stats pos-dashboard-stats">
        {stats.map((stat) => {
          const Icon = stat.icon
          return (
            <div className="admin-stat" key={stat.label}>
              <span className="admin-stat__icon">
                <Icon size={17} />
              </span>
              <span className="admin-stat__label">{stat.label}</span>
              <strong className="admin-stat__value">{stat.value}</strong>
              <span className="admin-stat__note">{stat.note}</span>
            </div>
          )
        })}
      </div>

      <div className="admin-split">
        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2>Recent orders</h2>
              <p>Latest activity across dine-in, pickup and delivery.</p>
            </div>
            <Link to="/admin/order-history" className="admin-link">
              History <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="admin-table admin-table--compact">
            <div className="admin-table__head admin-table__row--recent">
              <span>Order</span>
              <span>Guest / table</span>
              <span>Status</span>
              <span>Total</span>
            </div>
            {recentOrders.length === 0 ? (
              <div className="admin-empty">No orders yet.</div>
            ) : (
              recentOrders.map((order) => (
                <div className="admin-table__row admin-table__row--recent" key={order.id}>
                  <span>
                    <strong className="admin-strong">#{order.reference}</strong>
                    <small className="pos-recent-channel">{ORDER_TYPE_LABELS[order.orderType] || order.orderType}</small>
                  </span>
                  <span>{order.table?.number ? `Table ${order.table.number}` : order.customerName || 'Guest'}</span>
                  <span>
                    <AdminBadge tone={ORDER_STATUS_TONES[order.status] || 'amber'}>
                      {ORDER_STATUS_LABELS[order.status] || order.status}
                    </AdminBadge>
                  </span>
                  <span className="admin-strong">{formatINR(order.total, true)}</span>
                </div>
              ))
            )}
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2>Top dishes</h2>
              <p>Ordered across active service.</p>
            </div>
          </div>
          {popularItems.length === 0 ? (
            <div className="admin-empty">No dish sales recorded yet.</div>
          ) : (
            <ul className="admin-popular">
              {popularItems.map((dish) => (
                <li key={dish.name}>
                  <div className="admin-popular__row">
                    <strong>{dish.name}</strong>
                    <span>{dish.quantitySold} sold</span>
                  </div>
                  <div className="admin-popular__bar">
                    <span style={{ width: `${dish.share}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
          <div className="admin-card__foot">
            <span>{menuStats.hiddenItems ?? 0} dishes hidden from the menu</span>
          </div>
        </section>
      </div>

      <section className="admin-card pos-floor-snapshot">
        <div className="admin-card__head">
          <div>
            <h2>Floor snapshot</h2>
            <p>Real-time table availability and today's service mix.</p>
          </div>
          <Link to="/admin/tables" className="admin-link">
            Manage tables <ArrowUpRight size={13} />
          </Link>
        </div>
        <div className="pos-floor-grid">
          <div className="pos-floor-cell pos-floor-cell--available">
            <span>Available</span>
            <strong>{tableStats.available ?? 0}</strong>
            <small>Ready to seat</small>
          </div>
          <div className="pos-floor-cell pos-floor-cell--occupied">
            <span>Occupied</span>
            <strong>{tableStats.occupied ?? 0}</strong>
            <small>Active dining</small>
          </div>
          <div className="pos-floor-cell pos-floor-cell--bill">
            <span>Bill pending</span>
            <strong>{tableStats.billPending ?? 0}</strong>
            <small>Awaiting settlement</small>
          </div>
          <div className="pos-floor-cell pos-floor-cell--unavailable">
            <span>Unavailable</span>
            <strong>{unavailableTables}</strong>
            <small>Not in service</small>
          </div>
        </div>
        <div className="pos-mix-row">
          <div>
            <span>Dine-in</span>
            <strong>{breakdown.dineIn ?? 0}</strong>
          </div>
          <div>
            <span>Pickup</span>
            <strong>{breakdown.pickup ?? 0}</strong>
          </div>
          <div>
            <span>Delivery</span>
            <strong>{breakdown.delivery ?? 0}</strong>
          </div>
          <p>Today's orders by channel</p>
        </div>
      </section>
    </div>
  )
}
