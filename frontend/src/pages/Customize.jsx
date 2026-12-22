import { useEffect, useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Sparkle } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import { SlimFooter } from '../components/Footer.jsx'
import Stepper from '../components/Stepper.jsx'
import { formatINR } from '../data/menu'
import { getVariantKey, handleDishImageError, resolveVariantImage } from '../data/dishImages'
import { useMenu } from '../context/MenuContext.jsx'
import { useShop } from '../context/ShopContext.jsx'

const FALLBACK_VARIANT = { id: 'regular', label: 'Regular', note: 'Just as it comes', price: 0 }

export default function Customize() {
  const { slug = 'gujarati-thali' } = useParams()
  const { itemBySlug, isLoading, isError, error, reload } = useMenu()
  const { addItem } = useShop()
  const dish = itemBySlug(slug)

  const variants = dish?.options?.variants?.length ? dish.options.variants : [FALLBACK_VARIANT]
  const addOns = dish?.options?.addOns || []

  const [variantId, setVariantId] = useState(variants[0].id)
  const [selectedAddOns, setSelectedAddOns] = useState([])
  const [note, setNote] = useState('')
  const [qty, setQty] = useState(1)

  useEffect(() => {
    setVariantId((dish?.options?.variants?.[0] || FALLBACK_VARIANT).id)
    setSelectedAddOns([])
    setNote('')
    setQty(1)
  }, [slug, dish?.id])

  const variant = variants.find((entry) => entry.id === variantId) || variants[0]
  const variantKey =
    variant.key || getVariantKey(variant.label, variant.id === 'classic' || variant.id === 'regular')
  const productImage = dish ? resolveVariantImage(dish.slug, variantKey, dish.image) : ''
  const mediaImages = dish
    ? variants.reduce((shots, entry) => {
        const key = entry.key || getVariantKey(entry.label, entry.id === 'classic' || entry.id === 'regular')
        const src = resolveVariantImage(dish.slug, key, dish.image)
        if (src && !shots.some((shot) => shot.src === src)) shots.push({ src, variantKey: key })
        return shots
      }, [])
    : []
  const addOnTotal = addOns
    .filter((addOn) => selectedAddOns.includes(addOn.id))
    .reduce((sum, addOn) => sum + addOn.price, 0)

  const unitPrice = (dish?.price || 0) + variant.price + addOnTotal
  const total = unitPrice * qty

  const meta = useMemo(() => {
    const parts = [variant.label]
    const chosen = addOns.filter((addOn) => selectedAddOns.includes(addOn.id)).map((addOn) => addOn.label)
    if (chosen.length) parts.push(chosen.join(', '))
    return parts.join(' · ')
  }, [variant, addOns, selectedAddOns])

  function toggleAddOn(id) {
    setSelectedAddOns((prev) => (prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id]))
  }

  function handleAdd() {
    if (!dish) return
    const key = [dish.slug, variant.id, ...selectedAddOns].join('|')
    addItem(
      {
        id: dish.id,
        slug: dish.slug,
        name: dish.name,
        price: unitPrice,
        image: productImage,
        meta,
      },
      qty,
      {
        key,
        price: unitPrice,
        meta: note ? `${meta} · ${note}` : meta,
        note,
        quick: false,
        image: productImage,
        variantId: dish.options?.variants?.length ? variant.id : null,
        addOnIds: selectedAddOns,
      },
    )
  }

  if (isLoading || isError || !dish) {
    return (
      <div className="page page--customize">
        <Navbar />
        <main className="section customize">
          <div className="container">
            <Link to="/menu" className="back-link">
              <ArrowLeft size={15} /> Back to menu
            </Link>
            <div className="empty-card">
              <span className="eyebrow">
                {isLoading ? 'Loading' : isError ? 'Menu unavailable' : 'Not on the menu'}
              </span>
              <h2>
                {isLoading
                  ? 'Plating this up…'
                  : isError
                    ? 'We couldn’t reach the kitchen.'
                    : 'This dish has wandered off.'}
              </h2>
              <p>{isError ? error : 'Try another dish — there is plenty more to share.'}</p>
              {isError ? (
                <button type="button" className="btn btn--forest" onClick={reload}>
                  Try again
                </button>
              ) : (
                <Link to="/menu" className="btn btn--forest">
                  Explore the menu
                </Link>
              )}
            </div>
          </div>
        </main>
        <SlimFooter />
      </div>
    )
  }

  return (
    <div className="page page--customize">
      <Navbar />
      <main className="section customize">
        <div className="container">
          <Link to="/menu" className="back-link">
            <ArrowLeft size={15} /> Back to menu
          </Link>
          <div className="customize__grid">
            <article className="product-card">
              <div className={`product-card__media${mediaImages.length > 1 ? ' product-card__media--variants' : ''}`}>
                {mediaImages.map((shot) => {
                  const active = shot.src === productImage
                  return (
                    <img
                      key={shot.src}
                      src={shot.src}
                      alt={active ? dish.name : ''}
                      aria-hidden={active ? undefined : 'true'}
                      data-variant={shot.variantKey}
                      className={active ? 'product-card__photo--active' : undefined}
                      onError={handleDishImageError}
                      draggable="false"
                    />
                  )
                })}
              </div>
              <div className="product-card__body">
                <div className="product-card__meta">
                  <span className="eyebrow">The Sona Table</span>
                  <span className="tag tag--green product-card__veg">● Vegetarian</span>
                </div>
                <h1 className="product-card__title">{dish.name}</h1>
                <p className="product-card__desc">
                  {dish.slug === 'gujarati-thali'
                    ? 'A generous brass platter of seasonal shaak, dal, kadhi, rice, rotli and something sweet. A little of everything, just as it should be.'
                    : dish.description}
                </p>
                <div className="product-card__allergens">
                  <span className="eyebrow">Ask before ordering</span>
                  <p>Contains dairy, wheat and mustard. Tell us about any allergies before ordering.</p>
                </div>
              </div>
            </article>

            <aside className="options-card">
              <h2 className="options-card__title">Make it yours</h2>
              <p className="options-card__sub">Choose a size and add a little extra.</p>

              <div className="options-card__section">
                <span className="eyebrow">01 / Size &amp; variant</span>
                <div className="option-list">
                  {variants.map((entry) => (
                    <label
                      key={entry.id}
                      className={`option-row ${variantId === entry.id ? 'option-row--selected' : ''}`}
                    >
                      <input
                        type="radio"
                        name="variant"
                        value={entry.id}
                        checked={variantId === entry.id}
                        onChange={() => setVariantId(entry.id)}
                      />
                      <span className="option-row__radio" aria-hidden="true" />
                      <span className="option-row__text">
                        <strong>{entry.label}</strong>
                        {entry.note && <span>{entry.note}</span>}
                      </span>
                      <span className="option-row__price">
                        {entry.price === 0 ? formatINR(dish.price) : `+ ${formatINR(entry.price)}`}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {addOns.length > 0 && (
                <div className="options-card__section">
                  <span className="eyebrow">02 / Add something</span>
                  <div className="option-list">
                    {addOns.map((addOn) => {
                      const selected = selectedAddOns.includes(addOn.id)
                      return (
                        <label key={addOn.id} className={`option-row ${selected ? 'option-row--selected' : ''}`}>
                          <input
                            type="checkbox"
                            checked={selected}
                            onChange={() => toggleAddOn(addOn.id)}
                          />
                          <span className="option-row__check" aria-hidden="true">
                            {selected && <Check size={11} />}
                          </span>
                          <span className="option-row__text">
                            <strong>{addOn.label}</strong>
                          </span>
                          <span className="option-row__price">+ {formatINR(addOn.price)}</span>
                        </label>
                      )
                    })}
                  </div>
                </div>
              )}

              <div className="options-card__section">
                <label className="options-card__label" htmlFor="special-note">
                  Special cooking instructions
                </label>
                <textarea
                  id="special-note"
                  className="input input--area"
                  placeholder="e.g. Keep the pickle on the side"
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  rows={3}
                />
                <button type="button" className="btn btn--ghost-dark btn--small" onClick={() => setNote('Keep the pickle on the side.')}>
                  Use sample note
                </button>
              </div>

              <div className="options-card__total">
                <div>
                  <span className="eyebrow">Quantity</span>
                  <Stepper value={qty} onChange={setQty} min={1} />
                </div>
                <div className="options-card__total-price">
                  <span className="eyebrow">Item total</span>
                  <strong>{formatINR(total)}</strong>
                </div>
              </div>

              <button type="button" className="btn btn--forest btn--lg btn--block options-card__add" onClick={handleAdd}>
                Add to Cart <ArrowRight size={16} />
              </button>
              <p className="options-card__hint">
                <Sparkle size={11} /> Every dish is made fresh to order.
              </p>
            </aside>
          </div>
        </div>
      </main>
      <SlimFooter />
    </div>
  )
}
