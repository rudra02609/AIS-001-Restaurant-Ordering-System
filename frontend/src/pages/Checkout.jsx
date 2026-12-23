import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Loader2 } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import { SlimFooter } from '../components/Footer.jsx'
import Modal from '../components/Modal.jsx'
import { PICKUP_POINT, buildPickupPoint, fetchPublicSettings } from '../api/settings'
import { useShop } from '../context/ShopContext.jsx'
import { formatINR } from '../data/menu'

const DEMO_NAME = 'Anaya Patel'
const DEMO_PHONE = '+91 90000 00000'
const DEMO_ADDRESS = '24 Banyan Lane, Navrangpura, Ahmedabad 380009'

export default function Checkout() {
  const navigate = useNavigate()
  const { items, totals, placeOrder, setOrderType } = useShop()

  const [name, setName] = useState(DEMO_NAME)
  const [phone, setPhone] = useState(DEMO_PHONE)
  const [fulfillment, setFulfillment] = useState('delivery')
  const [address, setAddress] = useState(DEMO_ADDRESS)
  const [instructions, setInstructions] = useState('')
  const [payment, setPayment] = useState('cod')
  const [errors, setErrors] = useState({})
  const [submitError, setSubmitError] = useState('')
  const [placing, setPlacing] = useState(false)
  const [pickupPoint, setPickupPoint] = useState(PICKUP_POINT)

  useEffect(() => {
    setOrderType(fulfillment === 'delivery' ? 'DELIVERY' : 'PICKUP')
  }, [fulfillment, setOrderType])

  useEffect(() => {
    let active = true
    fetchPublicSettings()
      .then((settings) => {
        if (active && settings) setPickupPoint(buildPickupPoint(settings))
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const delivery = fulfillment === 'delivery' ? totals.delivery : 0
  const total = totals.total

  function resetDemo() {
    if (name || phone) {
      setName('')
      setPhone('')
      setErrors({})
      setSubmitError('')
    } else {
      setName(DEMO_NAME)
      setPhone(DEMO_PHONE)
      setErrors({})
      setSubmitError('')
    }
  }

  function validate() {
    const nextErrors = {}
    if (!name.trim()) nextErrors.name = 'Enter your name to continue.'
    const digits = phone.replace(/\D/g, '')
    const phoneValid = digits.length === 10 || (digits.length === 12 && digits.startsWith('91'))
    if (!phoneValid) nextErrors.phone = 'Enter a 10-digit mobile number.'
    if (fulfillment === 'delivery' && !address.trim()) nextErrors.address = 'Enter a delivery address.'
    setErrors(nextErrors)
    return Object.keys(nextErrors).length === 0
  }

  async function handlePlaceOrder() {
    if (items.length === 0 || placing) return
    if (!validate()) {
      setSubmitError('Check the highlighted fields and try again.')
      return
    }
    setSubmitError('')
    setPlacing(true)
    try {
      await placeOrder({
        customerName: name.trim(),
        customerPhone: phone.trim(),
        orderType: fulfillment,
        deliveryAddress: fulfillment === 'delivery' ? address.trim() : undefined,
        notes: instructions.trim() || undefined,
        paymentMethod: payment === 'online' ? 'SANDBOX_ONLINE' : 'COD',
      })
      navigate('/order/placed')
    } catch (error) {
      setSubmitError(error.message || 'We could not place your order. Please try again.')
    } finally {
      setPlacing(false)
    }
  }

  if (items.length === 0 && !placing) {
    return (
      <div className="page page--checkout">
        <Navbar />
        <main className="section flow-page">
          <div className="container">
            <Link to="/menu" className="back-link">
              <ArrowLeft size={15} /> Back to menu
            </Link>
            <span className="eyebrow">02 / Guest checkout</span>
            <h1 className="flow-title">Checkout</h1>
            <div className="empty-card">
              <span className="eyebrow">Your bag</span>
              <h2>Nothing to check out yet</h2>
              <p>Add a dish or two, then come back to finish your order.</p>
              <Link to="/menu" className="btn btn--forest">
                Browse the menu <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </main>
        <SlimFooter />
      </div>
    )
  }

  return (
    <div className="page page--checkout">
      <Navbar />
      <main className="section flow-page">
        <div className="container">
          <Link to="/cart" className="back-link">
            <ArrowLeft size={15} /> Back to bag
          </Link>
          <span className="eyebrow">02 / Guest checkout</span>
          <h1 className="flow-title">Checkout</h1>
          <p className="flow-sub">A few details and we’ll get your order started. No account needed.</p>

          <div className="checkout-layout">
            <div className="checkout-main">
              <section className="panel">
                <h2 className="panel__title">Contact details</h2>
                <div className="field-grid">
                  <div className="field">
                    <label htmlFor="full-name">Full name</label>
                    <input
                      id="full-name"
                      className={`input ${errors.name ? 'input--error' : ''}`}
                      value={name}
                      placeholder="Enter your name"
                      onChange={(event) => setName(event.target.value)}
                    />
                    {errors.name && <span className="field-error">{errors.name}</span>}
                  </div>
                  <div className="field">
                    <label htmlFor="mobile">Mobile number</label>
                    <input
                      id="mobile"
                      className={`input ${errors.phone ? 'input--error' : ''}`}
                      value={phone}
                      placeholder="Enter mobile number"
                      onChange={(event) => setPhone(event.target.value)}
                    />
                    {errors.phone && <span className="field-error">{errors.phone}</span>}
                  </div>
                </div>
                <button type="button" className="btn btn--ghost-dark btn--small" onClick={resetDemo}>
                  {name || phone ? 'Clear demo details' : 'Use demo contact details'}
                </button>
              </section>

              <section className="panel">
                <h2 className="panel__title">Choose fulfilment</h2>
                <div className="radio-cards">
                  <label className={`radio-card ${fulfillment === 'delivery' ? 'radio-card--active' : ''}`}>
                    <input
                      type="radio"
                      name="fulfillment"
                      value="delivery"
                      checked={fulfillment === 'delivery'}
                      onChange={() => setFulfillment('delivery')}
                    />
                    <span className="radio-card__dot" aria-hidden="true" />
                    Delivery
                  </label>
                  <label className={`radio-card ${fulfillment === 'pickup' ? 'radio-card--active' : ''}`}>
                    <input
                      type="radio"
                      name="fulfillment"
                      value="pickup"
                      checked={fulfillment === 'pickup'}
                      onChange={() => setFulfillment('pickup')}
                    />
                    <span className="radio-card__dot" aria-hidden="true" />
                    Pickup
                  </label>
                </div>

                {fulfillment === 'delivery' ? (
                  <div className="field">
                    <label htmlFor="address">Delivery address</label>
                    <input
                      id="address"
                      className={`input ${errors.address ? 'input--error' : ''}`}
                      value={address}
                      onChange={(event) => setAddress(event.target.value)}
                    />
                    {errors.address && <span className="field-error">{errors.address}</span>}
                  </div>
                ) : (
                  <div className="pickup-point">
                    <strong>{pickupPoint.title}</strong>
                    <span>{pickupPoint.detail}</span>
                  </div>
                )}

                <div className="field">
                  <label htmlFor="instructions">Order instructions (optional)</label>
                  <textarea
                    id="instructions"
                    className="input input--area"
                    rows={3}
                    placeholder="e.g. Call when you arrive"
                    value={instructions}
                    onChange={(event) => setInstructions(event.target.value)}
                  />
                </div>
              </section>

              <section className="panel">
                <h2 className="panel__title">Payment method</h2>
                <div className="pay-list">
                  <label className={`pay-row ${payment === 'cod' ? 'pay-row--selected' : ''}`}>
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      checked={payment === 'cod'}
                      onChange={() => setPayment('cod')}
                    />
                    <span className="pay-row__dot" aria-hidden="true" />
                    <span className="pay-row__text">
                      <strong>Cash on Delivery</strong>
                      <span>{fulfillment === 'delivery' ? 'Pay when your order arrives.' : 'Pay at pickup.'}</span>
                    </span>
                  </label>
                  <label className={`pay-row ${payment === 'online' ? 'pay-row--selected' : ''}`}>
                    <input
                      type="radio"
                      name="payment"
                      value="online"
                      checked={payment === 'online'}
                      onChange={() => setPayment('online')}
                    />
                    <span className="pay-row__dot" aria-hidden="true" />
                    <span className="pay-row__text">
                      <strong>Sandbox online payment</strong>
                      <span>Demo only. No money will be charged.</span>
                    </span>
                  </label>
                </div>
              </section>
            </div>

            <div className="checkout-aside"><aside className="summary-card checkout-summary">
              <h2 className="summary-card__title">Order summary</h2>
              <ul className="summary-card__items">
                {items.map((item) => (
                  <li key={item.key}>
                    <span>
                      {item.name}
                      {item.qty > 1 ? ` × ${item.qty}` : ''}
                    </span>
                    <span>{formatINR(item.price * item.qty)}</span>
                  </li>
                ))}
              </ul>
              <hr className="summary-card__rule" />
              <dl className="summary-card__totals">
                <div>
                  <dt>Subtotal</dt>
                  <dd>{formatINR(totals.subtotal, true)}</dd>
                </div>
                <div>
                  <dt>Tax (5%)</dt>
                  <dd>{formatINR(totals.tax, true)}</dd>
                </div>
                <div>
                  <dt>{fulfillment === 'delivery' ? 'Delivery fee' : 'Pickup'}</dt>
                  <dd>{fulfillment === 'delivery' ? formatINR(delivery, true) : 'Free'}</dd>
                </div>
              </dl>
              <hr className="summary-card__rule" />
              <div className="summary-card__total">
                <span>Total</span>
                <strong>{formatINR(total, true)}</strong>
              </div>
              <button type="button" className="btn btn--forest btn--block summary-card__cta" onClick={handlePlaceOrder} disabled={placing}>
                Place order <ArrowRight size={15} />
              </button>
              <p className="summary-card__hint">{payment === 'cod' ? 'Cash on delivery · pay when it arrives.' : 'Sandbox payment · no real money is collected.'}</p>
            </aside>
              <div className={`demo-note ${submitError ? 'demo-note--error' : ''}`}>
                {submitError ? (
                  submitError
                ) : (
                  <>
                    <strong>Demo order</strong> · No live payment or delivery.
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <SlimFooter />

      <Modal open={placing} onClose={() => {}} className="status-modal status-modal--placing" overlayClassName="modal-overlay--status">
        <span className="eyebrow">Order in progress</span>
        <h2 className="status-modal__title">Placing your order…</h2>
        <p className="status-modal__text">This is a demo. No payment will be taken.</p>
        <span className="status-modal__loader">
          <Loader2 size={16} className="spin" /> Sending it to the kitchen
        </span>
      </Modal>
    </div>
  )
}

