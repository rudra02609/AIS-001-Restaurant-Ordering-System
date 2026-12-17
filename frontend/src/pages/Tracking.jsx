import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import { SlimFooter } from '../components/Footer.jsx'
import { OrderDetails, OrderTimeline, demoOrder } from '../components/OrderBlocks.jsx'
import { useShop } from '../context/ShopContext.jsx'

export default function Tracking() {
  const { order } = useShop()
  const data = order || demoOrder
  const isPickup = data.fulfillment === 'pickup'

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
                  <span className="status-pill">In progress</span>
                </div>
                <h2 className="status-banner__title">We’re preparing your order.</h2>
                <p className="status-banner__text">{isPickup ? 'Pickup estimate · 15–25 min' : 'Delivery estimate · 30–40 min'}</p>
              </section>
              <OrderTimeline current={2} />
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
