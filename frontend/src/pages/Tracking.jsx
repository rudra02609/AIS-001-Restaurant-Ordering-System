import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import { SlimFooter } from '../components/Footer.jsx'
import { OrderDetails, OrderTimeline } from '../components/OrderBlocks.jsx'
import {
  STATUS_STEP,
  fetchTrackedOrder,
  readTrackingToken,
  statusHeadline,
  statusLabel,
} from '../api/orders'
import { useShop } from '../context/ShopContext.jsx'

const TERMINAL = ['COMPLETED', 'CANCELLED']

export default function Tracking() {
  const { order } = useShop()
  const token = readTrackingToken()
  const contextToken = order?.trackingToken || ''
  const contextMatch = contextToken && contextToken === token ? order : null

  const [tracked, setTracked] = useState(null)
  const [fetchError, setFetchError] = useState('')
  const [fetching, setFetching] = useState(Boolean(token) && !contextMatch)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (!token || contextMatch) return undefined
    let cancelled = false
    setFetching(true)
    setFetchError('')
    fetchTrackedOrder(token)
      .then((data) => {
        if (!cancelled) setTracked(data)
      })
      .catch((error) => {
        if (!cancelled) setFetchError(error.message)
      })
      .finally(() => {
        if (!cancelled) setFetching(false)
      })
    return () => {
      cancelled = true
    }
  }, [token, contextMatch, attempt])

  const data = tracked || contextMatch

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

  if (!data && fetching) {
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
              <button type="button" className="btn btn--forest" onClick={() => setAttempt((value) => value + 1)}>
                Try again
              </button>
            </div>
          </div>
        </main>
        <SlimFooter />
      </div>
    )
  }

  const isPickup = data.fulfillment === 'pickup'
  const isTerminal = TERMINAL.includes(data.status)
  const bannerText = isTerminal
    ? data.status === 'COMPLETED'
      ? 'Thanks for ordering from AANGAN Gujarati Restaurant.'
      : 'Nothing further will happen with this order.'
    : isPickup
      ? 'Pickup estimate · 15–25 min'
      : 'Delivery estimate · 30–40 min'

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
                  <span className="status-pill">{statusLabel(data.status)}</span>
                </div>
                <h2 className="status-banner__title">{statusHeadline(data.status)}</h2>
                <p className="status-banner__text">{bannerText}</p>
              </section>
              <OrderTimeline current={STATUS_STEP[data.status] ?? 0} />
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
