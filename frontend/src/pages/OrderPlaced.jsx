import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import { SlimFooter } from '../components/Footer.jsx'
import { OrderDetails, OrderTimeline, demoOrder } from '../components/OrderBlocks.jsx'
import { useShop } from '../context/ShopContext.jsx'

export default function OrderPlaced() {
  const { order } = useShop()
  const data = order || demoOrder

  return (
    <div className="page page--order">
      <Navbar />
      <main className="section flow-page">
        <div className="container">
          <span className="eyebrow">03 / Order status</span>
          <h1 className="flow-title">Order placed.</h1>
          <p className="flow-sub">Thanks for ordering from Sona &amp; Sons. Follow your order below.</p>

          <div className="order-layout">
            <div className="order-main">
              <section className="status-banner">
                <div className="status-banner__top">
                  <span className="eyebrow eyebrow--cream">Order {data.ref}</span>
                  <span className="status-pill">Placed</span>
                </div>
                <h2 className="status-banner__title">Order received.</h2>
                <p className="status-banner__text">The kitchen will confirm your order shortly.</p>
              </section>
              <OrderTimeline current={0} />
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
