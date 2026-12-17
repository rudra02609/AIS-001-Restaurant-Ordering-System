import { Link } from 'react-router-dom'
import { ArrowUpRight, IndianRupee, Layers, ShoppingBag, UtensilsCrossed } from 'lucide-react'
import { AdminHeader, AdminBadge } from './AdminDialog.jsx'
import { adminOrders, formatINR, menuAdminItems } from '../data/menu'

const stats = [
  { label: 'Net sales', value: '₹1,764.40', note: '5 completed prepayments', icon: IndianRupee },
  { label: 'Orders today', value: '6', note: '4 delivery · 2 pickup', icon: ShoppingBag },
  { label: 'Dishes', value: '8', note: 'across 6 categories', icon: UtensilsCrossed },
  { label: 'Categories', value: '6', note: '1 hidden dish', icon: Layers },
]

const toneByStatus = {
  Placed: 'amber',
  Confirmed: 'blue',
  Preparing: 'amber',
  Completed: 'green',
  Cancelled: 'red',
}

const popular = [
  { name: 'Gujarati Thali', sold: 14, share: 88 },
  { name: 'Khandvi', sold: 11, share: 70 },
  { name: 'Fafda-Jalebi', sold: 9, share: 58 },
  { name: 'Masala Chaas', sold: 8, share: 50 },
]

export default function Dashboard() {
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
            {adminOrders.map((order) => (
              <div className="admin-table__row admin-table__row--recent" key={order.id}>
                <span className="admin-strong">#{order.id}</span>
                <span>{order.customer}</span>
                <span>
                  <AdminBadge tone={toneByStatus[order.status]}>{order.status}</AdminBadge>
                </span>
                <span className="admin-strong">{formatINR(order.total, true)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="admin-card">
          <div className="admin-card__head">
            <div>
              <h2>Top dishes</h2>
              <p>This week · demo data.</p>
            </div>
          </div>
          <ul className="admin-popular">
            {popular.map((dish) => (
              <li key={dish.name}>
                <div className="admin-popular__row">
                  <strong>{dish.name}</strong>
                  <span>{dish.sold} sold</span>
                </div>
                <div className="admin-popular__bar">
                  <span style={{ width: `${dish.share}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <div className="admin-card__foot">
            <span>{menuAdminItems.filter((item) => !item.available).length} dish hidden from the menu</span>
          </div>
        </section>
      </div>
    </div>
  )
}
