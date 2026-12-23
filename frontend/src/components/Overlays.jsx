import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Check, X } from 'lucide-react'
import { useShop } from '../context/ShopContext.jsx'
import { formatINR } from '../data/menu'
import { handleDishImageError } from '../data/dishImages'
import Logo from './Logo.jsx'

export function ToastLayer() {
  const { toast, quick, dismissToast, dismissQuick } = useShop()

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(dismissToast, 8000)
    return () => window.clearTimeout(timer)
  }, [toast, dismissToast])

  if (!toast && !quick) return null

  if (quick) {
    return (
      <div className="toast-layer">
        <section className="toast toast--quick" role="status" aria-live="polite">
          <div className="toast__top">
            <span className="eyebrow toast__eyebrow">✦ Added to bag</span>
            <button type="button" className="icon-btn" aria-label="Close" onClick={dismissQuick}>
              <X size={16} />
            </button>
          </div>
          <h3 className="toast__title">A little something.</h3>
          <p className="toast__text">Your latest quick-add selection is shown below.</p>
          <div className="toast__quick-item">
            <span className="toast__quick-name">{quick.name}</span>
            <span className="toast__quick-price">{formatINR(quick.price)}</span>
          </div>
          <p className="toast__note">To try checkout, add the Gujarati Thali from the Meals section.</p>
          <button type="button" className="btn btn--forest btn--block" onClick={dismissQuick}>
            Continue browsing
          </button>
        </section>
      </div>
    )
  }

  return (
    <div className="toast-layer">
      <section className="toast" role="status" aria-live="polite">
        <div className="toast__top">
          <span className="eyebrow toast__eyebrow toast__eyebrow--check">
            <Check size={13} /> Added to your bag
          </span>
          <button type="button" className="icon-btn" aria-label="Close" onClick={dismissToast}>
            <X size={16} />
          </button>
        </div>
        <h3 className="toast__title">Good choice.</h3>
        <p className="toast__text">Your {toast.name} is in the bag.</p>
        <div className="toast__item">
          <img src={toast.image} alt="" className="toast__thumb" onError={handleDishImageError} />
          <div className="toast__item-text">
            <strong>{toast.name}</strong>
            <span>Made to order</span>
          </div>
          <span className="toast__price">{formatINR(toast.price)}</span>
        </div>
        <Link to="/cart" className="btn btn--forest btn--block" onClick={dismissToast}>
          View bag <ArrowRight size={15} />
        </Link>
      </section>
    </div>
  )
}

export function BagDrawer() {
  const { bagOpen, closeBag, items, totals, itemCount, updateQty } = useShop()

  useEffect(() => {
    if (!bagOpen) return undefined
    function handleKey(event) {
      if (event.key === 'Escape') closeBag()
    }
    document.addEventListener('keydown', handleKey)
    return () => document.removeEventListener('keydown', handleKey)
  }, [bagOpen, closeBag])

  if (!bagOpen) return null

  return (
    <div className="drawer-overlay" onMouseDown={(event) => event.target === event.currentTarget && closeBag()}>
      <aside className="bag-drawer" role="dialog" aria-modal="true" aria-label="Your bag">
        <div className="bag-drawer__head">
          <Logo dark />
          <button type="button" className="icon-btn" aria-label="Close bag" onClick={closeBag}>
            <X size={18} />
          </button>
        </div>
        {items.length === 0 ? (
          <div className="bag-drawer__empty">
            <span className="eyebrow">Your bag</span>
            <h3>Nothing in your bag yet</h3>
            <p>Find something delicious to make it yours.</p>
            <Link to="/menu" className="btn btn--forest" onClick={closeBag}>
              Browse the menu <ArrowRight size={15} />
            </Link>
          </div>
        ) : (
          <>
            <div className="bag-drawer__body">
              <div className="bag-drawer__title">
                <span className="eyebrow">Your bag</span>
                <span>{itemCount} item{itemCount === 1 ? '' : 's'}</span>
              </div>
              <ul className="bag-drawer__list">
                {items.map((item) => (
                  <li key={item.key} className="bag-drawer__row">
                    <img src={item.image} alt="" onError={handleDishImageError} />
                    <div className="bag-drawer__row-text">
                      <strong>{item.name}</strong>
                      <span>{item.meta}</span>
                      <div className="bag-drawer__qty">
                        <button type="button" aria-label={`Remove one ${item.name}`} onClick={() => updateQty(item.key, item.qty - 1)}>
                          −
                        </button>
                        <span>{item.qty}</span>
                        <button type="button" aria-label={`Add one ${item.name}`} onClick={() => updateQty(item.key, item.qty + 1)}>
                          +
                        </button>
                      </div>
                    </div>
                    <strong className="bag-drawer__price">{formatINR(item.price * item.qty)}</strong>
                  </li>
                ))}
              </ul>
            </div>
            <div className="bag-drawer__footer">
              <div className="bag-drawer__total">
                <span>Subtotal</span>
                <strong>{formatINR(totals.subtotal)}</strong>
              </div>
              <Link to="/cart" className="btn btn--forest btn--block" onClick={closeBag}>
                View bag <ArrowRight size={15} />
              </Link>
              <p className="bag-drawer__hint">Tax and delivery are calculated at checkout.</p>
            </div>
          </>
        )}
      </aside>
    </div>
  )
}
