import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  ArrowRight,
  Bike,
  CheckCircle2,
  Loader2,
  ShoppingBag,
  UtensilsCrossed,
} from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import { SlimFooter } from '../components/Footer.jsx'
import Modal from '../components/Modal.jsx'
import { fetchDineInTables } from '../api/orders'
import { PICKUP_POINT, buildPickupPoint, fetchPublicSettings } from '../api/settings'
import { useShop } from '../context/ShopContext.jsx'
import { formatINR } from '../data/menu'

const DEMO_NAME = 'Anaya Patel'
const DEMO_PHONE = '+91 90000 00000'
const DEMO_ADDRESS = '24 Banyan Lane, Navrangpura, Ahmedabad 380009'

const ORDER_TYPES = [
  { id: 'pickup', label: 'Pickup', hint: 'Ready in 15–25 min', Icon: ShoppingBag },
  { id: 'dine-in', label: 'Dine-in', hint: 'Order to your table', Icon: UtensilsCrossed },
  { id: 'delivery', label: 'Delivery', hint: '30–40 min doorstep', Icon: Bike },
]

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

  // Dine-in direct table selection state
  const [dineInTables, setDineInTables] = useState([])
  const [tablesLoading, setTablesLoading] = useState(false)
  const [tablesError, setTablesError] = useState('')
  const [selectedTableId, setSelectedTableId] = useState('')
  const [tablesRetryKey, setTablesRetryKey] = useState(0)

  useEffect(() => {
    const mapped =
      fulfillment === 'dine-in' ? 'DINE_IN' : fulfillment === 'pickup' ? 'PICKUP' : 'DELIVERY'
    setOrderType(mapped)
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

  useEffect(() => {
    if (fulfillment !== 'dine-in') return undefined
    let active = true
    fetchDineInTables()
      .then((data) => {
        if (!active) return
        const list = Array.isArray(data) ? data : []
        setDineInTables(list)
        setTablesError('')
        setSelectedTableId((current) =>
          list.some((table) => table.id === current && table.eligible) ? current : '',
        )
      })
      .catch((error) => {
        if (!active) return
        setTablesError(error.message || 'Unable to load restaurant tables right now.')
        setDineInTables([])
        setSelectedTableId('')
      })
      .finally(() => {
        if (active) setTablesLoading(false)
      })
    return () => {
      active = false
    }
  }, [fulfillment, tablesRetryKey])

  const isDineIn = fulfillment === 'dine-in'
  const isDelivery = fulfillment === 'delivery'
  const selectedTable = useMemo(
    () => dineInTables.find((table) => table.id === selectedTableId && table.eligible) || null,
    [dineInTables, selectedTableId],
  )
  const eligibleTables = useMemo(
    () => dineInTables.filter((table) => table.eligible),
    [dineInTables],
  )
  const canSubmitOrder = !placing && (!isDineIn || Boolean(selectedTable))
  const delivery = isDelivery ? totals.delivery : 0
  const total = totals.total

  function handleSelectFulfillment(next) {
    setFulfillment(next)
    if (next === 'dine-in') {
      setTablesLoading(true)
      setTablesError('')
    }
    setErrors({})
    setSubmitError('')
  }

  function handleSelectTable(table) {
    if (!table.eligible) return
    setSelectedTableId(table.id)
    setErrors((prev) => ({ ...prev, tableId: undefined }))
    setSubmitError('')
  }

  function resetDemo() {
    if (name || phone) {
      setName('')
      setPhone('')
    } else {
      setName(DEMO_NAME)
      setPhone(DEMO_PHONE)
    }
    setErrors({})
    setSubmitError('')
  }

  function validate() {
    const nextErrors = {}
    if (!name.trim()) nextErrors.name = 'Enter your name to continue.'
    const digits = phone.replace(/\D/g, '')
    const phoneValid = digits.length === 10 || (digits.length === 12 && digits.startsWith('91'))
    if (!phoneValid) nextErrors.phone = 'Enter a 10-digit mobile number.'
    if (isDelivery && !address.trim()) nextErrors.address = 'Enter a delivery address.'
    if (isDineIn && !selectedTable) nextErrors.tableId = 'Select your assigned table.'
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
      await placeOrder(
        isDineIn
          ? {
              customerName: name.trim(),
              customerPhone: phone.trim(),
              orderType: 'DINE_IN',
              tableId: selectedTable.id,
              notes: instructions.trim() || undefined,
            }
          : {
              customerName: name.trim(),
              customerPhone: phone.trim(),
              orderType: fulfillment,
              deliveryAddress: isDelivery ? address.trim() : undefined,
              notes: instructions.trim() || undefined,
              paymentMethod: payment === 'online' ? 'SANDBOX_ONLINE' : 'COD',
            },
      )
      navigate('/order/placed')
    } catch (error) {
      setSubmitError(error.message || 'We could not place your order. Please try again.')
      if (isDineIn) {
        fetchDineInTables()
          .then((data) => {
            const list = Array.isArray(data) ? data : []
            setDineInTables(list)
            setSelectedTableId((current) =>
              list.some((table) => table.id === current && table.eligible) ? current : '',
            )
          })
          .catch(() => {})
      }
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
                <div className="radio-cards radio-cards--three" role="radiogroup" aria-label="Order type">
                  {ORDER_TYPES.map((option) => {
                    const Icon = option.Icon
                    const active = fulfillment === option.id
                    return (
                      <label
                        key={option.id}
                        className={`radio-card radio-card--stacked ${active ? 'radio-card--active' : ''}`}
                      >
                        <input
                          type="radio"
                          name="fulfillment"
                          value={option.id}
                          checked={active}
                          onChange={() => handleSelectFulfillment(option.id)}
                        />
                        <span className="radio-card__icon" aria-hidden="true">
                          <Icon size={18} />
                        </span>
                        <span className="radio-card__copy">
                          <strong>{option.label}</strong>
                          <span>{option.hint}</span>
                        </span>
                      </label>
                    )
                  })}
                </div>

                {isDelivery && (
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
                )}

                {fulfillment === 'pickup' && (
                  <div className="pickup-point">
                    <strong>{pickupPoint.title}</strong>
                    <span>{pickupPoint.detail}</span>
                  </div>
                )}

                {isDineIn && (
                  <div className="dine-in-panel" aria-label="Select Your Table">
                    <div className="dine-in-panel__head">
                      <h3>Select Your Table</h3>
                      <p>Choose the table assigned to you by our restaurant staff.</p>
                    </div>

                    {tablesLoading ? (
                      <p className="dine-in-panel__hint">Loading tables…</p>
                    ) : tablesError ? (
                      <div>
                        <p className="field-error dine-in-panel__msg" role="alert">
                          {tablesError}
                        </p>
                        <button
                          type="button"
                          className="btn btn--ghost-dark btn--small"
                          style={{ marginTop: 10 }}
                          onClick={() => {
                            setTablesLoading(true)
                            setTablesError('')
                            setTablesRetryKey((key) => key + 1)
                          }}
                        >
                          Retry loading tables
                        </button>
                      </div>
                    ) : dineInTables.length === 0 ? (
                      <p className="dine-in-panel__hint">
                        Please ask our restaurant staff to assign you a table before placing a dine-in order.
                      </p>
                    ) : (
                      <>
                        <div className="table-tile-grid" role="group" aria-label="Restaurant tables">
                          {dineInTables.map((table) => {
                            const selected = table.id === selectedTableId && table.eligible
                            return (
                              <button
                                key={table.id}
                                type="button"
                                className={`table-tile ${selected ? 'table-tile--selected' : ''} ${
                                  !table.eligible ? 'table-tile--disabled' : ''
                                }`}
                                disabled={!table.eligible}
                                aria-pressed={selected}
                                aria-label={`Table ${table.number}${table.eligible ? ', selectable' : ', unavailable'}`}
                                onClick={() => handleSelectTable(table)}
                              >
                                <UtensilsCrossed size={14} aria-hidden="true" />
                                <strong>{table.number}</strong>
                              </button>
                            )
                          })}
                        </div>

                        {eligibleTables.length === 0 ? (
                          <p className="dine-in-panel__hint">
                            Please ask our restaurant staff to assign you a table before placing a dine-in order.
                          </p>
                        ) : selectedTable ? (
                          <p className="dine-in-panel__verified">
                            <CheckCircle2 size={15} /> Table {selectedTable.number} selected — our staff will confirm your order after you submit it.
                          </p>
                        ) : (
                          <p className="dine-in-panel__hint">
                            Highlighted tables are ready for dine-in ordering. Greyed-out tables require staff assignment.
                          </p>
                        )}
                      </>
                    )}
                    {errors.tableId && <span className="field-error dine-in-panel__msg">{errors.tableId}</span>}
                  </div>
                )}

                <div className="field">
                  <label htmlFor="instructions">
                    {isDineIn ? 'Special instructions (optional)' : 'Order instructions (optional)'}
                  </label>
                  <textarea
                    id="instructions"
                    className="input input--area"
                    rows={3}
                    placeholder={isDineIn ? 'e.g. Less spicy, Jain preparation' : 'e.g. Call when you arrive'}
                    value={instructions}
                    onChange={(event) => setInstructions(event.target.value)}
                  />
                </div>
              </section>

              <section className="panel">
                <h2 className="panel__title">Payment method</h2>
                {isDineIn ? (
                  <div className="pay-list">
                    <label className="pay-row pay-row--selected">
                      <input type="radio" name="payment" value="restaurant" checked readOnly />
                      <span className="pay-row__dot" aria-hidden="true" />
                      <span className="pay-row__text">
                        <strong>Pay at Restaurant</strong>
                        <span>Your confirmed dine-in orders are combined on one table bill when you finish.</span>
                      </span>
                    </label>
                  </div>
                ) : (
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
                        <span>{isDelivery ? 'Pay when your order arrives.' : 'Pay at pickup.'}</span>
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
                )}
              </section>
            </div>

            <div className="checkout-aside">
              <aside className="summary-card checkout-summary">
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
                    <dt>{isDelivery ? 'Delivery fee' : isDineIn ? 'Dine-in service' : 'Pickup'}</dt>
                    <dd>{isDelivery ? formatINR(delivery, true) : 'Free'}</dd>
                  </div>
                </dl>
                <hr className="summary-card__rule" />
                <div className="summary-card__total">
                  <span>Total</span>
                  <strong>{formatINR(total, true)}</strong>
                </div>
                <button
                  type="button"
                  className="btn btn--forest btn--block summary-card__cta"
                  onClick={handlePlaceOrder}
                  disabled={!canSubmitOrder}
                >
                  {isDineIn ? 'Place Dine-in Order' : 'Place order'} <ArrowRight size={15} />
                </button>
                <p className="summary-card__hint">
                  {isDineIn
                    ? selectedTable
                      ? `Table ${selectedTable.number} · awaiting staff confirmation after placing.`
                      : 'Select your assigned table above to place a dine-in order.'
                    : payment === 'cod'
                      ? isDelivery
                        ? 'Cash on delivery · pay when it arrives.'
                        : 'Pay at pickup counter.'
                      : 'Sandbox payment · no real money is collected.'}
                </p>
              </aside>
              <div className={`demo-note ${submitError ? 'demo-note--error' : ''}`}>
                {submitError ? (
                  submitError
                ) : (
                  <>
                    <strong>{isDineIn ? 'Table service' : 'Demo order'}</strong> ·{' '}
                    {isDineIn
                      ? 'Orders are reviewed by our staff before preparation.'
                      : 'No live payment or delivery.'}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
      <SlimFooter />

      <Modal
        open={placing}
        onClose={() => {}}
        className="status-modal status-modal--placing"
        overlayClassName="modal-overlay--status"
      >
        <span className="eyebrow">Order in progress</span>
        <h2 className="status-modal__title">Placing your order…</h2>
        <p className="status-modal__text">
          {isDineIn
            ? 'Sending your order request to our restaurant staff for confirmation.'
            : 'This is a demo. No payment will be taken.'}
        </p>
        <span className="status-modal__loader">
          <Loader2 size={16} className="spin" /> Sending it to the kitchen
        </span>
      </Modal>
    </div>
  )
}
