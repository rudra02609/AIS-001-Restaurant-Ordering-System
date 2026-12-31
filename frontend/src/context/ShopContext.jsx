import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { ApiError, apiFetch } from '../api/client'
import { findMenuItem, loadMenu } from '../api/menu'
import {
  confirmSandboxPayment,
  createDineInOrder as createDineInOrderRequest,
  createOrder as createOrderRequest,
  readLastOrder,
  saveLastOrder,
  saveTrackingToken,
  toUiOrder,
} from '../api/orders'
import { DELIVERY_FEE, TAX_RATE, THALI_SLUGS } from '../data/menu'
import { resolveDishImage, resolveMenuItemImage } from '../data/dishImages'

const ShopContext = createContext(null)

const CART_TOKEN_KEY = 'ais.cartToken'
const FALLBACK_IMAGE = '/images/dish-detail-thali.jpg'

function readCartToken() {
  return localStorage.getItem(CART_TOKEN_KEY) || ''
}

function writeCartToken(token) {
  if (token) localStorage.setItem(CART_TOKEN_KEY, token)
  else localStorage.removeItem(CART_TOKEN_KEY)
}

/** Identity of a configured cart line, used to merge repeat adds into one row. */
function lineSignature(line) {
  const addOnIds = (line.addOns || []).map((entry) => entry.addOnId || entry.id).sort().join(',')
  const variantId = THALI_SLUGS.includes(line.slug) ? '' : line.variantId || ''
  return [line.slug, variantId, addOnIds, line.instructions || ''].join('~')
}

function requestSignature({ slug, variantId, addOnIds, note }) {
  const normalizedVariantId = THALI_SLUGS.includes(slug) ? '' : variantId || ''
  return [slug, normalizedVariantId, [...(addOnIds || [])].sort().join(','), note || ''].join('~')
}

function buildMeta(line) {
  const parts = []
  if (line.variantName && !THALI_SLUGS.includes(line.slug)) parts.push(line.variantName)
  const addOnNames = (line.addOns || []).map((entry) => entry.name)
  if (addOnNames.length) parts.push(addOnNames.join(', '))
  if (line.instructions) parts.push(line.instructions)
  return parts.length ? parts.join(' · ') : 'Made to order'
}

function toUiItem(line) {
  return {
    key: line.id,
    id: line.id,
    slug: line.slug,
    name: line.name,
    price: line.unitPrice,
    qty: line.quantity,
    image: resolveMenuItemImage(line.slug, line.imageUrl || FALLBACK_IMAGE),
    meta: buildMeta(line),
    note: line.instructions || '',
  }
}

async function resolveMenuItem(dish) {
  if (dish.id) return dish
  await loadMenu()
  const found = findMenuItem(dish.slug)
  if (!found) {
    throw new ApiError(`${dish.name} is not available right now.`, { code: 'ITEM_NOT_FOUND' })
  }
  return found
}

export function ShopProvider({ children }) {
  const [cartLines, setCartLines] = useState([])
  const [pricing, setPricing] = useState(null)
  const [cartToken, setCartToken] = useState(readCartToken)
  const [orderType, setOrderTypeState] = useState('DELIVERY')
  const [order, setOrder] = useState(readLastOrder)
  const [cartError, setCartError] = useState('')
  const [isLoadingCart, setIsLoadingCart] = useState(() => Boolean(readCartToken()))
  const [toast, setToast] = useState(null)
  const [quick, setQuick] = useState(null)
  const [bagOpen, setBagOpen] = useState(false)

  const linesRef = useRef([])
  const orderTypeRef = useRef(orderType)
  const queueRef = useRef(Promise.resolve())

  const enqueue = useCallback((task) => {
    const run = queueRef.current.then(task, task)
    queueRef.current = run.then(
      () => undefined,
      () => undefined,
    )
    return run
  }, [])

  const applyCart = useCallback((cart) => {
    if (!cart) return
    linesRef.current = cart.items || []
    setCartLines((cart.items || []).map(toUiItem))
    setPricing(cart.pricing || null)
    setCartToken(cart.token)
    writeCartToken(cart.token)
    setCartError('')
  }, [])

  const refreshCart = useCallback(
    async (type = orderTypeRef.current) => {
      const token = readCartToken()
      if (!token) {
        linesRef.current = []
        setCartLines([])
        setPricing(null)
        setIsLoadingCart(false)
        return null
      }
      setIsLoadingCart(true)
      try {
        const cart = await apiFetch(`/cart?orderType=${type}`, { cartToken: token })
        applyCart(cart)
        return cart
      } catch (error) {
        if (error.status === 404) {
          linesRef.current = []
          setCartLines([])
          setPricing(null)
          setCartToken('')
          writeCartToken('')
        } else {
          setCartError(error.message)
        }
        return null
      } finally {
        setIsLoadingCart(false)
      }
    },
    [applyCart],
  )

  useEffect(() => {
    refreshCart()
  }, [refreshCart])

  const setOrderType = useCallback(
    (type) => {
      if (type === orderTypeRef.current) return
      orderTypeRef.current = type
      setOrderTypeState(type)
      enqueue(() => refreshCart(type))
    },
    [enqueue, refreshCart],
  )

  const addItem = useCallback(
    (dish, qty = 1, extras = {}) => {
      const key = extras.key || dish.slug
      const price = extras.price ?? dish.price
      const image = extras.image || resolveDishImage(dish.slug, dish.image) || FALLBACK_IMAGE
      const meta = extras.meta || dish.meta || 'Made to order'

      const isQuick = extras.quick ?? !THALI_SLUGS.includes(dish.slug)
      if (isQuick) setQuick({ name: dish.name, price })
      else setToast({ name: dish.name, price, image })

      setCartLines((prev) => {
        const existing = prev.find((item) => item.key === key)
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, qty: item.qty + qty, price, meta, image } : item,
          )
        }
        return [
          ...prev,
          {
            key,
            id: key,
            slug: dish.slug,
            name: dish.name,
            price,
            qty,
            meta,
            image,
            note: extras.note || '',
          },
        ]
      })

      return enqueue(async () => {
        try {
          const target = await resolveMenuItem(dish)
          const cartTokenValue = readCartToken() || undefined
          const signature = requestSignature({
            slug: target.slug,
            variantId: extras.variantId,
            addOnIds: extras.addOnIds,
            note: extras.note,
          })
          const match = linesRef.current.find((line) => lineSignature(line) === signature)

          const cart = match
            ? await apiFetch(`/cart/items/${match.id}`, {
                method: 'PATCH',
                cartToken: cartTokenValue,
                body: { quantity: match.quantity + qty },
              })
            : await apiFetch('/cart/items', {
                method: 'POST',
                cartToken: cartTokenValue,
                body: {
                  menuItemId: target.id,
                  variantId: extras.variantId || null,
                  quantity: qty,
                  addOnIds: extras.addOnIds || [],
                  ...(extras.note ? { instructions: extras.note } : {}),
                },
              })
          applyCart(cart)
        } catch (error) {
          setCartError(error.message)
          await refreshCart()
        }
      })
    },
    [enqueue, applyCart, refreshCart],
  )

  const removeItem = useCallback(
    (key) => {
      setCartLines((prev) => prev.filter((item) => item.key !== key))
      const line = linesRef.current.find((entry) => entry.id === key)
      if (!line) return Promise.resolve()
      return enqueue(async () => {
        try {
          const cart = await apiFetch(`/cart/items/${line.id}`, {
            method: 'DELETE',
            cartToken: readCartToken(),
          })
          applyCart(cart)
        } catch (error) {
          setCartError(error.message)
          await refreshCart()
        }
      })
    },
    [enqueue, applyCart, refreshCart],
  )

  const updateQty = useCallback(
    (key, qty) => {
      if (qty <= 0) return removeItem(key)
      setCartLines((prev) => prev.map((item) => (item.key === key ? { ...item, qty } : item)))
      const line = linesRef.current.find((entry) => entry.id === key)
      if (!line) return Promise.resolve()
      return enqueue(async () => {
        try {
          const cart = await apiFetch(`/cart/items/${line.id}`, {
            method: 'PATCH',
            cartToken: readCartToken(),
            body: { quantity: qty },
          })
          applyCart(cart)
        } catch (error) {
          setCartError(error.message)
          await refreshCart()
        }
      })
    },
    [enqueue, applyCart, refreshCart, removeItem],
  )

  const clearCart = useCallback(() => {
    setCartLines([])
    setPricing(null)
    if (!readCartToken()) return Promise.resolve()
    return enqueue(async () => {
      try {
        const cart = await apiFetch('/cart', { method: 'DELETE', cartToken: readCartToken() })
        applyCart(cart)
      } catch (error) {
        if (error.status !== 404) setCartError(error.message)
        await refreshCart()
      }
    })
  }, [enqueue, applyCart, refreshCart])

  const placeOrder = useCallback(async (form) => {
    const isDineIn = form.orderType === 'dine-in' || form.orderType === 'DINE_IN'
    const cartTokenValue = readCartToken() || undefined
    const created = isDineIn
      ? await createDineInOrderRequest({ ...form, cartToken: cartTokenValue })
      : await createOrderRequest({ ...form, cartToken: cartTokenValue })
    const nextOrder = toUiOrder(created)

    if (!isDineIn && nextOrder.trackingToken && form.paymentMethod === 'SANDBOX_ONLINE' && created.payments?.[0]) {
      try {
        const confirmed = await confirmSandboxPayment({
          paymentId: created.payments[0].id,
          trackingToken: nextOrder.trackingToken,
          outcome: 'SUCCESS',
        })
        if (confirmed?.payment?.status) nextOrder.paymentStatus = confirmed.payment.status
      } catch {
        // The order exists; the sandbox payment simply stays pending.
      }
    }

    setOrder(nextOrder)
    saveLastOrder(nextOrder)
    if (nextOrder.trackingToken) saveTrackingToken(nextOrder.trackingToken)

    linesRef.current = []
    setCartLines([])
    setPricing(null)
    setCartToken('')
    writeCartToken('')
    return nextOrder
  }, [])

  const totals = useMemo(() => {
    if (pricing) {
      return {
        subtotal: pricing.subtotal,
        tax: pricing.taxAmount,
        delivery: pricing.deliveryFee,
        total: pricing.total,
      }
    }
    const subtotal = cartLines.reduce((sum, item) => sum + item.price * item.qty, 0)
    const tax = Math.round(subtotal * TAX_RATE * 100) / 100
    const delivery = subtotal > 0 && orderType === 'DELIVERY' ? DELIVERY_FEE : 0
    return {
      subtotal,
      tax,
      delivery,
      total: Math.round((subtotal + tax + delivery) * 100) / 100,
    }
  }, [pricing, cartLines, orderType])

  const itemCount = cartLines.reduce((sum, item) => sum + item.qty, 0)

  const value = {
    items: cartLines,
    totals,
    itemCount,
    order,
    toast,
    quick,
    bagOpen,
    cartToken,
    orderType,
    cartError,
    isLoadingCart,
    addItem,
    updateQty,
    removeItem,
    clearCart,
    placeOrder,
    setOrderType,
    refreshCart,
    clearCartError: () => setCartError(''),
    dismissToast: () => setToast(null),
    dismissQuick: () => setQuick(null),
    openBag: () => setBagOpen(true),
    closeBag: () => setBagOpen(false),
  }

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>
}

export function useShop() {
  const context = useContext(ShopContext)
  if (!context) {
    throw new Error('useShop must be used within ShopProvider')
  }
  return context
}
