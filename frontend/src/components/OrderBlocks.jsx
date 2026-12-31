import { Check } from 'lucide-react'
import { formatINR } from '../data/menu'

export function buildTimelineSteps(fulfillment = 'delivery') {
  if (fulfillment === 'dine-in') {
    return [
      { title: 'Awaiting Confirmation', description: 'Waiting for our restaurant staff to confirm your order.' },
      { title: 'Order Confirmed', description: 'The kitchen has confirmed your order.' },
      { title: 'Preparing Your Food', description: 'Your dishes are being prepared fresh.' },
      { title: 'Ready to Serve', description: 'Our staff will bring your food to your table.' },
      { title: 'Order Served', description: 'Enjoy your meal at AANGAN.' },
    ]
  }
  const isPickup = fulfillment === 'pickup'
  return [
    { title: 'Placed', description: 'Your order has reached us.' },
    { title: 'Confirmed', description: 'The kitchen has accepted your order.' },
    { title: 'Preparing', description: 'Your meal is being made fresh.' },
    isPickup
      ? { title: 'Ready for pickup', description: 'Collect your order from the counter.' }
      : { title: 'Out for delivery', description: 'A courier will bring it to your door.' },
    { title: 'Completed', description: 'Enjoy every bite.' },
  ]
}

export const timelineSteps = buildTimelineSteps('delivery')

const cancelledSteps = [
  { title: 'Placed', description: 'Your order has reached us.' },
  { title: 'Cancelled', description: 'This order was cancelled.' },
]

export function OrderTimeline({ current, status = '', fulfillment = 'delivery' }) {
  const isCancelled = status === 'CANCELLED'
  const isCompleted = status === 'COMPLETED'
  const steps = isCancelled ? cancelledSteps : buildTimelineSteps(fulfillment)
  const activeIndex = isCompleted ? steps.length : isCancelled ? 1 : current
  return (
    <section className="timeline-card">
      <h2 className="timeline-card__title">Order timeline</h2>
      <ol className="timeline">
        {steps.map((step, index) => {
          const done = index < activeIndex
          const active = !isCompleted && index === activeIndex
          return (
            <li key={step.title} className={`timeline__step ${done ? 'timeline__step--done' : ''} ${active ? 'timeline__step--active' : ''}`}>
              <span className="timeline__dot">
                {done ? <Check size={12} /> : String(index + 1).padStart(2, '0')}
              </span>
              <div className="timeline__text">
                <strong>{step.title}</strong>
                <span>{step.description}</span>
              </div>
              {active && <span className="timeline__now">Now</span>}
            </li>
          )
        })}
      </ol>
    </section>
  )
}

export function OrderDetails({ order }) {
  const data = order
  if (!data) return null
  const isPickup = data.fulfillment === 'pickup'
  const isDineIn = data.fulfillment === 'dine-in'
  const fulfillmentLabel = isDineIn
    ? `Dine-in${data.tableNumber ? ` · Table ${data.tableNumber}` : ''}`
    : isPickup
      ? 'Pickup'
      : 'Delivery'
  const paymentLabel = isDineIn
    ? 'Pay at Restaurant'
    : data.payment === 'online'
      ? 'Sandbox online'
      : 'Cash on delivery'
  return (
    <section className="details-card">
      <h2 className="details-card__title">Order details</h2>
      <ul className="details-card__items">
        {data.items.map((item, index) => (
          <li key={`${item.name}-${index}`}>
            <span>
              {item.name}
              {item.qty > 1 ? ` × ${item.qty}` : ''}
            </span>
            <span>{formatINR(item.price * item.qty)}</span>
          </li>
        ))}
      </ul>
      <hr className="details-card__rule" />
      <dl className="details-card__totals">
        <div>
          <dt>Subtotal</dt>
          <dd>{formatINR(data.subtotal, true)}</dd>
        </div>
        <div>
          <dt>Tax (5%)</dt>
          <dd>{formatINR(data.tax, true)}</dd>
        </div>
        <div>
          <dt>Fulfilment</dt>
          <dd>{isPickup || isDineIn ? 'Free' : formatINR(data.delivery, true)}</dd>
        </div>
      </dl>
      <hr className="details-card__rule" />
      <div className="details-card__total">
        <span>Total</span>
        <strong>{formatINR(data.total, true)}</strong>
      </div>
      <div className="details-card__fulfilment">
        <span className="eyebrow">
          {fulfillmentLabel} · {paymentLabel}
        </span>
        {isDineIn ? (
          <p>{data.tableNumber ? `Served at Table ${data.tableNumber}` : 'Served at your assigned table'}</p>
        ) : (
          <p>{data.address}</p>
        )}
      </div>
    </section>
  )
}
