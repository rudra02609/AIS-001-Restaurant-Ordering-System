import { useEffect, useMemo, useState } from 'react'
import { Minus, Plus, Search, Trash2 } from 'lucide-react'
import AdminDialog from '../AdminDialog.jsx'
import { createDineInOrder, getAdminSettings, listAdminMenuItems } from '../../api/admin.js'
import { formatINR } from '../../data/menu.js'

function lineKey() {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID()
  return `${Date.now()}-${Math.random()}`
}

function availableVariants(item) {
  return (item?.variants || []).filter((variant) => variant.isAvailable !== false)
}

function availableAddOns(item) {
  return (item?.addOns || []).filter((addOn) => addOn.isAvailable !== false)
}

export default function OrderBuilder({ open, table, onClose, onCreated }) {
  const [items, setItems] = useState([])
  const [taxPercent, setTaxPercent] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [loadError, setLoadError] = useState('')
  const [search, setSearch] = useState('')
  const [categoryId, setCategoryId] = useState('ALL')
  const [activeItem, setActiveItem] = useState(null)
  const [variantId, setVariantId] = useState('')
  const [addOnIds, setAddOnIds] = useState([])
  const [quantity, setQuantity] = useState(1)
  const [instructions, setInstructions] = useState('')
  const [cart, setCart] = useState([])
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [notes, setNotes] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (!open) return undefined
    let active = true
    async function load() {
      setIsLoading(true)
      setLoadError('')
      try {
        const [menuItems, settings] = await Promise.all([
          listAdminMenuItems({ limit: 100 }),
          getAdminSettings().catch(() => null),
        ])
        if (!active) return
        setItems(Array.isArray(menuItems) ? menuItems : [])
        setTaxPercent(Number(settings?.taxPercent || 0))
      } catch (err) {
        if (!active) return
        setLoadError(err.message || 'Unable to load the menu.')
      } finally {
        if (active) setIsLoading(false)
      }
    }
    load()
    return () => {
      active = false
    }
  }, [open])

  const categories = useMemo(() => {
    const map = new Map()
    items.forEach((item) => {
      if (item.category?.id) map.set(item.category.id, item.category.name)
    })
    return Array.from(map, ([id, name]) => ({ id, name }))
  }, [items])

  const visibleItems = useMemo(() => {
    const query = search.trim().toLowerCase()
    return items.filter((item) => {
      const matchesCategory = categoryId === 'ALL' || item.category?.id === categoryId
      const matchesSearch =
        !query ||
        item.name.toLowerCase().includes(query) ||
        (item.description || '').toLowerCase().includes(query)
      return matchesCategory && matchesSearch
    })
  }, [items, search, categoryId])

  const activeVariants = availableVariants(activeItem)
  const activeAddOns = availableAddOns(activeItem)
  const selectedVariant = activeVariants.find((variant) => variant.id === variantId) || null
  const selectedAddOns = activeAddOns.filter((addOn) => addOnIds.includes(addOn.id))
  const unitPrice = activeItem
    ? Number(activeItem.price || 0) +
      Number(selectedVariant?.priceDelta || 0) +
      selectedAddOns.reduce((sum, addOn) => sum + Number(addOn.price || 0), 0)
    : 0

  const subtotal = cart.reduce((sum, line) => sum + line.lineTotal, 0)
  const taxAmount = (subtotal * taxPercent) / 100
  const total = subtotal + taxAmount

  function chooseItem(item) {
    setSubmitError('')
    if (!item.isAvailable) {
      setSubmitError(`${item.name} is currently unavailable.`)
      return
    }
    setActiveItem(item)
    const variants = availableVariants(item)
    const defaultVariant = variants.find((variant) => variant.isDefault) || variants[0]
    setVariantId(defaultVariant?.id || '')
    setAddOnIds([])
    setQuantity(1)
    setInstructions('')
  }

  function toggleAddOn(addOnId) {
    setAddOnIds((prev) =>
      prev.includes(addOnId) ? prev.filter((id) => id !== addOnId) : [...prev, addOnId],
    )
  }

  function addToCart() {
    if (!activeItem || quantity < 1) return
    setCart((prev) => [
      ...prev,
      {
        key: lineKey(),
        menuItemId: activeItem.id,
        name: activeItem.name,
        variantId: variantId || null,
        variantName: selectedVariant?.name || null,
        addOnIds: selectedAddOns.map((addOn) => addOn.id),
        addOnNames: selectedAddOns.map((addOn) => addOn.name),
        quantity,
        unitPrice,
        lineTotal: unitPrice * quantity,
        instructions: instructions.trim() || null,
      },
    ])
    setActiveItem(null)
    setAddOnIds([])
    setQuantity(1)
    setInstructions('')
  }

  function removeCartLine(key) {
    setCart((prev) => prev.filter((line) => line.key !== key))
  }

  async function submitOrder() {
    if (!table || cart.length === 0) return
    setSubmitError('')
    setIsSubmitting(true)
    try {
      const payload = {
        tableId: table.id,
        items: cart.map((line) => ({
          menuItemId: line.menuItemId,
          variantId: line.variantId || null,
          quantity: line.quantity,
          addOnIds: line.addOnIds,
          instructions: line.instructions || undefined,
        })),
        ...(customerName.trim() ? { customerName: customerName.trim() } : {}),
        ...(customerPhone.trim() ? { customerPhone: customerPhone.trim() } : {}),
        ...(notes.trim() ? { notes: notes.trim() } : {}),
      }
      const order = await createDineInOrder(payload)
      setCart([])
      onCreated?.(order)
    } catch (err) {
      setSubmitError(err.message || 'Unable to place the dine-in order.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <AdminDialog
      open={open}
      onClose={onClose}
      title={table ? `Add order / Table ${table.number}` : 'Add dine-in order'}
      subtitle="Build the order at the table. Kitchen and bill totals are calculated by the server."
      drawer
      width="620px"
    >
      <div className="pos-builder">
        {loadError && <div className="admin-alert admin-alert--error">{loadError}</div>}
        {submitError && <div className="admin-alert admin-alert--error">{submitError}</div>}

        {!activeItem ? (
          <>
            <div className="pos-builder__filters">
              <label className="admin-field">
                <span>Search menu</span>
                <div className="admin-search">
                  <Search size={15} />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Search dishes"
                    aria-label="Search menu items"
                  />
                </div>
              </label>
            </div>
            <div className="admin-pills pos-builder__categories">
              <button
                type="button"
                className={`admin-pill ${categoryId === 'ALL' ? 'admin-pill--active' : ''}`}
                onClick={() => setCategoryId('ALL')}
              >
                All items
              </button>
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  className={`admin-pill ${categoryId === category.id ? 'admin-pill--active' : ''}`}
                  onClick={() => setCategoryId(category.id)}
                >
                  {category.name}
                </button>
              ))}
            </div>

            {isLoading ? (
              <div className="admin-empty">Loading menu...</div>
            ) : visibleItems.length === 0 ? (
              <div className="admin-empty">No dishes match this search.</div>
            ) : (
              <div className="pos-menu-grid">
                {visibleItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    className={`pos-menu-item ${!item.isAvailable ? 'is-unavailable' : ''}`}
                    onClick={() => chooseItem(item)}
                    disabled={!item.isAvailable}
                  >
                    <span className="pos-menu-item__type">{item.foodType === 'NON_VEG' ? 'Non-veg' : item.foodType === 'EGG' ? 'Egg' : 'Veg'}</span>
                    <strong>{item.name}</strong>
                    <span className="pos-menu-item__price">{formatINR(item.price, true)}</span>
                    <small>
                      {item.isAvailable
                        ? [item.variants?.length ? `${item.variants.length} variants` : '', item.addOns?.length ? `${item.addOns.length} add-ons` : '']
                            .filter(Boolean)
                            .join(' / ') || 'Tap to add'
                        : 'Unavailable'}
                    </small>
                  </button>
                ))}
              </div>
            )}
          </>
        ) : (
          <div className="pos-config">
            <button type="button" className="admin-link pos-config__back" onClick={() => setActiveItem(null)}>
              Back to menu
            </button>
            <div className="pos-config__head">
              <div>
                <h3>{activeItem.name}</h3>
                <p>{activeItem.description || 'Configure this dish for the table order.'}</p>
              </div>
              <strong>{formatINR(unitPrice, true)}</strong>
            </div>

            {activeVariants.length > 0 && (
              <div className="pos-config__group">
                <span className="admin-label">Variant</span>
                <div className="pos-choice-grid">
                  {activeVariants.map((variant) => (
                    <button
                      key={variant.id}
                      type="button"
                      className={`pos-choice ${variantId === variant.id ? 'is-selected' : ''}`}
                      onClick={() => setVariantId(variant.id)}
                    >
                      <span>{variant.name}</span>
                      <small>{Number(variant.priceDelta || 0) ? `+ ${formatINR(variant.priceDelta, true)}` : 'Included'}</small>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeAddOns.length > 0 && (
              <div className="pos-config__group">
                <span className="admin-label">Add-ons</span>
                <div className="pos-choice-grid">
                  {activeAddOns.map((addOn) => (
                    <button
                      key={addOn.id}
                      type="button"
                      className={`pos-choice ${addOnIds.includes(addOn.id) ? 'is-selected' : ''}`}
                      onClick={() => toggleAddOn(addOn.id)}
                    >
                      <span>{addOn.name}</span>
                      <small>+ {formatINR(addOn.price, true)}</small>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="pos-config__group">
              <label className="admin-field">
                <span>Kitchen instructions (optional)</span>
                <input
                  value={instructions}
                  onChange={(event) => setInstructions(event.target.value)}
                  placeholder="Less spicy, no onion..."
                  maxLength={300}
                />
              </label>
            </div>

            <div className="pos-config__actions">
              <div className="pos-qty">
                <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity((value) => Math.max(1, value - 1))}>
                  <Minus size={14} />
                </button>
                <span>{quantity}</span>
                <button type="button" aria-label="Increase quantity" onClick={() => setQuantity((value) => Math.min(50, value + 1))}>
                  <Plus size={14} />
                </button>
              </div>
              <button type="button" className="admin-btn admin-btn--primary" onClick={addToCart}>
                Add to order / {formatINR(unitPrice * quantity, true)}
              </button>
            </div>
          </div>
        )}

        <div className="pos-builder__cart">
          <div className="pos-builder__cart-head">
            <div>
              <h3>Current order</h3>
              <p>{cart.length} line{cart.length === 1 ? '' : 's'} for Table {table?.number || '-'}</p>
            </div>
          </div>
          {cart.length === 0 ? (
            <div className="admin-empty">Choose dishes from the menu to start this order.</div>
          ) : (
            <ul className="pos-cart-list">
              {cart.map((line) => (
                <li key={line.key}>
                  <div>
                    <strong>{line.name}</strong>
                    <span>
                      {line.variantName ? `${line.variantName} / ` : ''}
                      {line.addOnNames.length ? `${line.addOnNames.join(', ')} / ` : ''}
                      {line.quantity} x {formatINR(line.unitPrice, true)}
                    </span>
                    {line.instructions && <small>Note: {line.instructions}</small>}
                  </div>
                  <div className="pos-cart-list__end">
                    <strong>{formatINR(line.lineTotal, true)}</strong>
                    <button type="button" aria-label={`Remove ${line.name}`} onClick={() => removeCartLine(line.key)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className="pos-builder__customer">
            <label className="admin-field">
              <span>Customer name (optional)</span>
              <input
                value={customerName}
                onChange={(event) => setCustomerName(event.target.value)}
                placeholder={`Table ${table?.number || ''}`}
                maxLength={80}
              />
            </label>
            <label className="admin-field">
              <span>Phone (optional)</span>
              <input
                value={customerPhone}
                onChange={(event) => setCustomerPhone(event.target.value)}
                placeholder="Phone number"
                maxLength={20}
              />
            </label>
          </div>
          <label className="admin-field">
            <span>Order notes (optional)</span>
            <input
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Birthday, allergy note..."
              maxLength={500}
            />
          </label>

          <div className="pos-builder__totals">
            <div>
              <span>Subtotal</span>
              <span>{formatINR(subtotal, true)}</span>
            </div>
            <div>
              <span>Estimated tax ({taxPercent}%)</span>
              <span>{formatINR(taxAmount, true)}</span>
            </div>
            <div className="pos-builder__grand">
              <span>Estimated total</span>
              <strong>{formatINR(total, true)}</strong>
            </div>
          </div>

          <button
            type="button"
            className="admin-btn admin-btn--primary pos-builder__submit"
            disabled={cart.length === 0 || isSubmitting}
            onClick={submitOrder}
          >
            {isSubmitting ? 'Placing order...' : `Place dine-in order / ${formatINR(total, true)}`}
          </button>
        </div>
      </div>
    </AdminDialog>
  )
}
