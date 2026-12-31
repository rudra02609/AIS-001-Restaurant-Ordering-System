import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import { SlimFooter } from '../components/Footer.jsx'
import { OrderDetails, OrderTimeline } from '../components/OrderBlocks.jsx'
import {
  STATUS_STEP,
  readTrackingToken,
  statusBannerText,
  statusHeadline,
  statusLabel,
} from '../api/orders'
import { useTrackedOrder } from '../hooks/useTrackedOrder'

export default function Tracking() {
  const token = readTrackingToken()
  const { order: data, error: fetchError, isLoading, retry } = useTrackedOrder(token)

  if (!token && !data) {
    return (
      <div className="page page--tracking">
        <Navbar />
        <main className="section flow-page">
          <div className="container">
            <span className="eyebrow">03 / Order status</span>
            <h1 className="flow-title">Your order is in.</h1>
            <div className="empty-card">
              <span className="eyebrow">No order yet</span>
              <h2>There’s nothing to track.</h2>
              <p>Place an order and you can follow it here, from kitchen to doorstep.</p>
              <Link to="/menu" className="btn btn--forest">
                Explore the menu <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </main>
        <SlimFooter />
      </div>
    )
  }

  if (!data && isLoading) {
    return (
      <div className="page page--tracking">
        <Navbar />
        <main className="section flow-page">
          <div className="container">
            <span className="eyebrow">03 / Order status</span>
            <h1 className="flow-title">Your order is in.</h1>
            <div className="empty-card">
              <span className="eyebrow">Loading</span>
              <h2>Fetching your order…</h2>
              <p>One moment while we check with the kitchen.</p>
            </div>
          </div>
        </main>
        <SlimFooter />
      </div>
    )
  }

  if (!data) {
    return (
      <div className="page page--tracking">
        <Navbar />
        <main className="section flow-page">
          <div className="container">
            <span className="eyebrow">03 / Order status</span>
            <h1 className="flow-title">Your order is in.</h1>
            <div className="empty-card">
              <span className="eyebrow">Order unavailable</span>
              <h2>We couldn’t load that order.</h2>
              <p>{fetchError}</p>
              <button type="button" className="btn btn--forest" onClick={retry}>
                Try again
              </button>
            </div>
          </div>
        </main>
        <SlimFooter />
      </div>
    )
  }

  const bannerText = statusBannerText(data.status, data.fulfillment, data.tableNumber, data.rejectionReason)

  return (
    <div className="page page--tracking">
      <Navbar />
      <main className="section flow-page">
        <div className="container">
          <span className="eyebrow">03 / Order status</span>
          <h1 className="flow-title">Your order is in.</h1>
          <p className="flow-sub">Track your order here as it makes its way from our kitchen.</p>

          <div className="order-layout">
            <div className="order-main">
              <section className="status-banner">
                <div className="status-banner__top">
                  <span className="eyebrow eyebrow--cream">Order {data.ref}</span>
                  <span className="status-pill">{statusLabel(data.status, data.fulfillment)}</span>
                </div>
                <h2 className="status-banner__title">{statusHeadline(data.status, data.fulfillment)}</h2>
                <p className="status-banner__text">{bannerText}</p>
              </section>
              <OrderTimeline
                current={STATUS_STEP[data.status] ?? 0}
                status={data.status}
                fulfillment={data.fulfillment}
              />
            </div>
            <div className="order-aside">
              <OrderDetails order={data} />
              <Link to="/menu" className="btn btn--ghost-dark btn--block order-btn">
                Back to menu <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </main>
      <SlimFooter />
    </div>
  )
}
