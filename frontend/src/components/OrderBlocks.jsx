import { Check } from 'lucide-react'
import { formatINR } from '../data/menu'

export const timelineSteps = [
  { title: 'Placed', description: 'Your order has reached us.' },
  { title: 'Confirmed', description: 'The kitchen has accepted your order.' },
  { title: 'Preparing', description: 'Your meal is being made fresh.' },
  { title: 'Out for delivery', description: 'A courier will bring it to your door.' },
  { title: 'Completed', description: 'Enjoy every bite.' },
]

export function OrderTimeline({ current }) {
  return (
    <section className="timeline-card">
      <h2 className="timeline-card__title">Order timeline</h2>
      <ol className="timeline">
        {timelineSteps.map((step, index) => {
          const done = index < current
          const active = index === current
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

export const demoOrder = {
  ref: '#SS-1042',
  customer: 'Anaya Patel',
  fulfillment: 'delivery',
  payment: 'cod',
  items: [
    { name: 'Gujarati Thali', qty: 1, price: 349 },
    { name: 'Khandvi', qty: 1, price: 149 },
  ],
  subtotal: 498,
  tax: 24.9,
  delivery: 45,
  total: 567.9,
  address: '24 Banyan Lane, Navrangpura, Ahmedabad 380009',
}

export function OrderDetails({ order }) {
  const data = order || demoOrder
  const isPickup = data.fulfillment === 'pickup'
  return (
    <section className="details-card">
      <h2 className="details-card__title">Order details</h2>
      <ul className="details-card__items">
        {data.items.map((item) => (
          <li key={item.name}>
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
          <dd>{isPickup ? 'Free' : formatINR(data.delivery, true)}</dd>
        </div>
      </dl>
      <hr className="details-card__rule" />
      <div className="details-card__total">
        <span>Total</span>
        <strong>{formatINR(data.total, true)}</strong>
      </div>
      <div className="details-card__fulfilment">
        <span className="eyebrow">
          {isPickup ? 'Pickup' : 'Delivery'} · {data.payment === 'online' ? 'Sandbox online' : 'Cash on delivery'}
        </span>
        <p>{data.address}</p>
      </div>
    </section>
  )
}
