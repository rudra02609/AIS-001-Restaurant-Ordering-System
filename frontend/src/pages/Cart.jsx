import { Link } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Sparkle } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import { SlimFooter } from '../components/Footer.jsx'
import Stepper from '../components/Stepper.jsx'
import { useShop } from '../context/ShopContext.jsx'
import { formatINR } from '../data/menu'
import { handleDishImageError } from '../data/dishImages'

export default function Cart() {
  const { items, totals, updateQty, removeItem, isLoadingCart } = useShop()

  return (
    <div className="page page--cart">
      <Navbar />
      <main className="section flow-page">
        <div className="container">
          <Link to="/menu" className="back-link">
            <ArrowLeft size={15} /> Back to menu
          </Link>
          <span className="eyebrow">01 / Your order</span>
          <h1 className="flow-title">Your bag</h1>
          <p className="flow-sub">Review your dishes, then choose delivery or pickup at checkout.</p>

          {isLoadingCart ? (
            <div className="empty-card">
              <span className="eyebrow">Loading</span>
              <h2>Fetching your bag…</h2>
              <p>One moment while we check what you have chosen.</p>
            </div>
          ) : items.length === 0 ? (
            <div className="empty-card">
              <span className="eyebrow">Your bag</span>
              <h2>Nothing in your bag yet</h2>
              <p>Find something delicious to make it yours.</p>
              <Link to="/menu" className="btn btn--forest">
                Browse the menu <ArrowRight size={15} />
              </Link>
            </div>
          ) : (
            <div className="cart-layout">
              <div className="cart-main">
                <div className="cart-list">
                  {items.map((item) => (
                    <article className="cart-item" key={item.key}>
                      <img src={item.image} alt="" className="cart-item__thumb" onError={handleDishImageError} />
                      <div className="cart-item__body">
                        <div className="cart-item__top">
                          <div>
                            <h2 className="cart-item__name">{item.name}</h2>
                            <p className="cart-item__meta">{item.meta}</p>
                          </div>
                          <span className="cart-item__price">{formatINR(item.price * item.qty)}</span>
                        </div>
                        <div className="cart-item__bottom">
                          <div className="cart-item__links">
                            <Link to={`/menu/${item.slug}`} className="link-forest">
                              Edit
                            </Link>
                            <button type="button" className="link-danger" onClick={() => removeItem(item.key)}>
                              Remove
                            </button>
                          </div>
                          <Stepper value={item.qty} onChange={(value) => updateQty(item.key, value)} min={1} compact />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
                <div className="made-note">
                  <Sparkle size={13} /> Made to order, packed with care.
                </div>
              </div>

              <aside className="summary-card">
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
                    <dt>Delivery fee</dt>
                    <dd>{formatINR(totals.delivery, true)}</dd>
                  </div>
                </dl>
                <hr className="summary-card__rule" />
                <div className="summary-card__total">
                  <span>Total</span>
                  <strong>{formatINR(totals.total, true)}</strong>
                </div>
                <Link to="/checkout" className="btn btn--forest btn--block summary-card__cta">
                  Continue to checkout <ArrowRight size={15} />
                </Link>
                <p className="summary-card__hint">No account needed. All prices are in INR.</p>
              </aside>
            </div>
          )}
        </div>
      </main>
      <SlimFooter />
    </div>
  )
}
