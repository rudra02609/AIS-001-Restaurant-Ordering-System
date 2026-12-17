import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight, IndianRupee, Layers, ShoppingBag, UtensilsCrossed } from 'lucide-react'
import { AdminHeader, AdminBadge } from './AdminDialog.jsx'
import { getAnalyticsOverview, getPopularItems } from '../api/admin'
import { formatINR } from '../data/menu'

const toneByStatus = {
  PLACED: 'amber',
  CONFIRMED: 'blue',
  PREPARING: 'amber',
  READY_FOR_PICKUP: 'green',
  OUT_FOR_DELIVERY: 'blue',
  COMPLETED: 'green',
  CANCELLED: 'red',
}

const statusLabel = {
  PLACED: 'Placed',
  CONFIRMED: 'Confirmed',
  PREPARING: 'Preparing',
  READY_FOR_PICKUP: 'Ready',
  OUT_FOR_DELIVERY: 'On the way',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
}

export default function Dashboard() {
  const [overview, setOverview] = useState(null)
  const [popularItems, setPopularItems] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function loadDashboard() {
      try {
        setIsLoading(true)
        setError('')
        const [overviewData, popularData] = await Promise.all([
          getAnalyticsOverview(),
          getPopularItems({ limit: 4 }),
        ])
        if (!active) return
        setOverview(overviewData)
        const maxQty = Math.max(...(popularData || []).map((item) => item.quantitySold || 0), 1)
        setPopularItems(
          (popularData || []).map((item) => ({
            ...item,
            share: Math.round(((item.quantitySold || 0) / maxQty) * 100),
          })),
        )
      } catch (err) {
        if (!active) return
        setError(err.message || 'Failed to load dashboard.')
      } finally {
        if (active) setIsLoading(false)
      }
    }
    loadDashboard()
    return () => {
      active = false
    }
  }, [])

  if (isLoading) {
    return (
      <div className="admin-page">
        <AdminHeader title="Dashboard" subtitle="Loading service overview…" />
      </div>
    )
  }

  const menuStats = overview?.menuStats || {}
  const recentOrders = (overview?.recentOrders || []).slice(0, 6)

  const stats = [
    {
      label: 'Net sales',
      value: formatINR(overview?.recordedRevenue ?? 0, true),
      note: `${overview?.completedOrders ?? 0} completed orders`,
      icon: IndianRupee,
    },
    {
      label: 'Orders today',
      value: String(overview?.ordersToday ?? 0),
      note: `${overview?.pendingOrders ?? 0} in progress · ${overview?.totalOrders ?? 0} total`,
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

  return (
    <div className="admin-page">
      <AdminHeader
        title="Dashboard"
        subtitle="A calm overview of today’s service."
        action={
          <Link to="/admin/menu" className="admin-btn admin-btn--primary">
            Manage menu
          </Link>
        }
      />

      {error && <div className="admin-alert admin-alert--error">{error}</div>}

      <div className="admin-stats">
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
              <p>Latest activity from the service queue.</p>
            </div>
            <Link to="/admin/orders" className="admin-link">
              View all <ArrowUpRight size={13} />
            </Link>
          </div>
          <div className="admin-table admin-table--compact">
            <div className="admin-table__head admin-table__row--recent">
              <span>Order</span>
              <span>Customer</span>
              <span>Status</span>
              <span>Total</span>
            </div>
            {recentOrders.length === 0 ? (
              <div className="admin-empty">No orders yet.</div>
            ) : (
              recentOrders.map((order) => (
                <div className="admin-table__row admin-table__row--recent" key={order.id}>
                  <span className="admin-strong">#{order.reference}</span>
                  <span>{order.customerName || 'Guest'}</span>
                  <span>
                    <AdminBadge tone={toneByStatus[order.status] || 'amber'}>
                      {statusLabel[order.status] || order.status}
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
    </div>
  )
}
