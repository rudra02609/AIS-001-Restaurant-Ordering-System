import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, ArrowRight, Check, Sparkle } from 'lucide-react'
import Navbar from '../components/Navbar.jsx'
import { SlimFooter } from '../components/Footer.jsx'
import Stepper from '../components/Stepper.jsx'
import { THALI_SLUGS, formatINR, thaliAllergens } from '../data/menu'
import { getVariantKey, handleDishImageError, resolveVariantImage } from '../data/dishImages'
import { useMenu } from '../context/MenuContext.jsx'
import { useShop } from '../context/ShopContext.jsx'

const FALLBACK_VARIANT = { id: 'regular', label: 'Regular', note: 'Just as it comes', price: 0 }

export default function Customize() {
  const { slug = 'gujarati-thali' } = useParams()
  const { items, itemBySlug, isLoading, isError, error, reload } = useMenu()
  const { addItem } = useShop()
  const isThaliPage = THALI_SLUGS.includes(slug)
  const [thaliSlug, setThaliSlug] = useState(isThaliPage ? slug : '')

  useEffect(() => {
    if (THALI_SLUGS.includes(slug)) setThaliSlug(slug)
  }, [slug])

  const thaliItems = useMemo(
    () =>
      THALI_SLUGS.map((entry) => items.find((item) => item.slug === entry)).filter(Boolean),
    [items],
  )
  const activeSlug = isThaliPage ? thaliSlug || slug : slug
  const dish = isThaliPage
    ? thaliItems.find((item) => item.slug === activeSlug) || itemBySlug(activeSlug)
    : itemBySlug(slug)

  const variants = dish?.options?.variants?.length ? dish.options.variants : [FALLBACK_VARIANT]
  const addOns = dish?.options?.addOns || []

  const [variantId, setVariantId] = useState(variants[0].id)
  const [selectedAddOns, setSelectedAddOns] = useState([])
  const [note, setNote] = useState('')
  const [qty, setQty] = useState(1)
  const previousDishRef = useRef({ id: null, isThali: false })

  useEffect(() => {
    if (!dish) return
    const previous = previousDishRef.current
    if (previous.id === dish.id) return
    previousDishRef.current = { id: dish.id, isThali: isThaliPage }

    if (previous.isThali && isThaliPage) {
      setSelectedAddOns((current) => current.filter((id) => addOns.some((addOn) => addOn.id === id)))
      return
    }

    setVariantId((dish.options?.variants?.[0] || FALLBACK_VARIANT).id)
    setSelectedAddOns([])
    setNote('')
    setQty(1)
  }, [dish?.id, isThaliPage])

  const selectedVariant = variants.find((entry) => entry.id === variantId) || variants[0]
  const variant = isThaliPage ? FALLBACK_VARIANT : selectedVariant
  const variantKey =
    variant.key || getVariantKey(variant.label, variant.id === 'classic' || variant.id === 'regular')
  const productImage = dish
    ? isThaliPage
      ? dish.image
      : resolveVariantImage(dish.slug, variantKey, dish.image)
    : ''

  const variantShots = dish
    ? variants.reduce((shots, entry) => {
        const key = entry.key || getVariantKey(entry.label, entry.id === 'classic' || entry.id === 'regular')
        const src = resolveVariantImage(dish.slug, key, dish.image)
        if (src && !shots.some((shot) => shot.src === src)) shots.push({ src, variantKey: key })
        return shots
      }, [])
    : []
  const thaliShots = thaliItems.map((item) => ({
    src: item.image,
    key: item.slug,
    thaliSlug: item.slug,
  }))
  const mediaImages = isThaliPage
    ? thaliShots.length
      ? thaliShots
      : dish
        ? [{ src: productImage, key: dish.slug, thaliSlug: dish.slug }]
        : []
    : variantShots

  const activeSelectedAddOns = addOns
    .filter((addOn) => selectedAddOns.includes(addOn.id))
    .map((addOn) => addOn.id)
  const chosenAddOns = addOns.filter((addOn) => activeSelectedAddOns.includes(addOn.id))
  const addOnTotal = chosenAddOns.reduce((sum, addOn) => sum + addOn.price, 0)
  const unitPrice = (dish?.price || 0) + (isThaliPage ? 0 : variant.price) + addOnTotal
  const total = unitPrice * qty

  const metaParts = []
  if (!isThaliPage) metaParts.push(variant.label)
  if (chosenAddOns.length) metaParts.push(chosenAddOns.map((addOn) => addOn.label).join(', '))
  const baseMeta = metaParts.join(' · ')
  const displayMeta = note ? [baseMeta, note].filter(Boolean).join(' · ') : baseMeta || 'Made to order'

  const dietaryLabel =
    dish?.foodType === 'NON_VEG'
      ? 'Non-vegetarian'
      : dish?.foodType === 'EGG'
        ? 'Contains egg'
        : 'Vegetarian'

  function toggleAddOn(id) {
    setSelectedAddOns((prev) => (prev.includes(id) ? prev.filter((entry) => entry !== id) : [...prev, id]))
  }

  function handleAdd() {
    if (!dish) return
    const cartVariantId = isThaliPage
      ? null
      : dish.options?.variants?.length
        ? variant.id
        : null
    const key = [dish.slug, isThaliPage ? 'thali' : variant.id, ...activeSelectedAddOns].join('|')
    addItem(
      {
        id: dish.id,
        slug: dish.slug,
        name: dish.name,
        price: unitPrice,
        image: productImage,
        meta: baseMeta || 'Made to order',
      },
      qty,
      {
        key,
        price: unitPrice,
        meta: displayMeta,
        note,
        quick: false,
        image: productImage,
        variantId: cartVariantId,
        addOnIds: activeSelectedAddOns,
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
              <div
                className={`product-card__media${
                  isThaliPage
                    ? ' product-card__media--thali'
                    : mediaImages.length > 1
                      ? ' product-card__media--variants'
                      : ''
                }`}
              >
                {mediaImages.map((shot) => {
                  const active = isThaliPage ? shot.key === dish.slug : shot.src === productImage
                  return (
                    <img
                      key={shot.key || shot.src}
                      src={shot.src}
                      alt={active ? dish.name : ''}
                      aria-hidden={active ? undefined : 'true'}
                      data-thali={shot.thaliSlug}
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
                  <span className="eyebrow">AANGAN Gujarati Restaurant</span>
                  <span className="tag tag--green product-card__veg">● {dietaryLabel}</span>
                </div>
                <h1 className="product-card__title">{dish.name}</h1>
                <p className="product-card__desc">{dish.description}</p>
                <div className="product-card__allergens">
                  <span className="eyebrow">Ask before ordering</span>
                  <p>
                    {thaliAllergens[dish.slug] ||
                      'Contains dairy, wheat and mustard. Tell us about any allergies before ordering.'}
                  </p>
                </div>
              </div>
            </article>

            <aside className="options-card">
              <h2 className="options-card__title">Make it yours</h2>
              <p className="options-card__sub">
                {isThaliPage ? 'Choose a thali and add a little extra.' : 'Choose a size and add a little extra.'}
              </p>

              {isThaliPage ? (
                <div className="options-card__section">
                  <span className="eyebrow">01 / Choose your thali</span>
                  <div className="option-list">
                    {thaliItems.map((entry) => {
                      const selected = entry.slug === dish.slug
                      return (
                        <label
                          key={entry.slug}
                          className={`option-row ${selected ? 'option-row--selected' : ''}`}
                        >
                          <input
                            type="radio"
                            name="thali"
                            value={entry.slug}
                            checked={selected}
                            onChange={() => setThaliSlug(entry.slug)}
                          />
                          <span className="option-row__radio" aria-hidden="true" />
                          <span className="option-row__text">
                            <strong>{entry.name}</strong>
                          </span>
                          <span className="option-row__price">{formatINR(entry.price)}</span>
                        </label>
                      )
                    })}
                  </div>
                </div>
              ) : (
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
              )}

              {addOns.length > 0 && (
                <div className="options-card__section">
                  <span className="eyebrow">02 / Add something</span>
                  <div className="option-list">
                    {addOns.map((addOn) => {
                      const selected = activeSelectedAddOns.includes(addOn.id)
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
