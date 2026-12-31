import { Link, Navigate } from 'react-router-dom'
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
import { useShop } from '../context/ShopContext.jsx'
import { useTrackedOrder } from '../hooks/useTrackedOrder'

export default function OrderPlaced() {
  const { order: contextOrder } = useShop()
  const token = contextOrder?.trackingToken || readTrackingToken()
  const { order: trackedOrder } = useTrackedOrder(token, contextOrder)
  const data = trackedOrder || contextOrder

  if (!data) return <Navigate to="/menu" replace />

  const isPlaced = data.status === 'PLACED'
  const bannerText = isPlaced && data.fulfillment !== 'dine-in'
    ? 'The kitchen will confirm your order shortly.'
    : statusBannerText(data.status, data.fulfillment, data.tableNumber, data.rejectionReason)

  return (
    <div className="page page--order">
      <Navbar />
      <main className="section flow-page">
        <div className="container">
          <span className="eyebrow">03 / Order status</span>
          <h1 className="flow-title">Order placed.</h1>
          <p className="flow-sub">Thanks for ordering from AANGAN Gujarati Restaurant. Follow your order below.</p>

          <div className="order-layout">
            <div className="order-main">
              <section className="status-banner">
                <div className="status-banner__top">
                  <span className="eyebrow eyebrow--cream">Order {data.ref}</span>
                  <span className="status-pill">{statusLabel(data.status, data.fulfillment)}</span>
                </div>
                <h2 className="status-banner__title">
                  {isPlaced && data.fulfillment !== 'dine-in'
                    ? 'Order received.'
                    : statusHeadline(data.status, data.fulfillment)}
                </h2>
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
              <Link to="/order/tracking" className="btn btn--forest btn--block order-btn">
                Track my order <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </main>
      <SlimFooter />
    </div>
  )
}
