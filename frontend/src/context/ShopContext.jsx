import { createContext, useContext, useMemo, useState } from 'react'
import { DELIVERY_FEE, TAX_RATE } from '../data/menu'

const ShopContext = createContext(null)

const seedItems = [
  {
    key: 'gujarati-thali',
    slug: 'gujarati-thali',
    name: 'Gujarati Thali',
    price: 349,
    qty: 1,
    meta: 'Classic thali · Made to order',
    image: '/images/dish-detail-thali.jpg',
  },
  {
    key: 'khandvi',
    slug: 'khandvi',
    name: 'Khandvi',
    price: 149,
    qty: 1,
    meta: 'Six pieces · Coconut & mustard',
    image: '/images/dish-khandvi.jpg',
  },
]

const THALI_SLUGS = ['gujarati-thali', 'mini-gujarati-thali', 'kathiyawadi-thali']

export function ShopProvider({ children }) {
  const [items, setItems] = useState(seedItems)
  const [order, setOrder] = useState(null)
  const [toast, setToast] = useState(null)
  const [quick, setQuick] = useState(null)
  const [bagOpen, setBagOpen] = useState(false)

  function addItem(dish, qty = 1, extras = {}) {
    const key = extras.key || dish.slug
    setItems((prev) => {
      const existing = prev.find((item) => item.key === key)
      if (existing) {
        return prev.map((item) =>
          item.key === key ? { ...item, qty: item.qty + qty } : item,
        )
      }
      return [
        ...prev,
        {
          key,
          slug: dish.slug,
          name: dish.name,
          price: extras.price ?? dish.price,
          qty,
          meta: extras.meta || dish.meta || 'Made to order',
          image: extras.image || dish.image || '/images/dish-detail-thali.jpg',
          note: extras.note || '',
        },
      ]
    })

    const isQuick = extras.quick ?? !THALI_SLUGS.includes(dish.slug)
    if (isQuick) {
      setQuick({ name: dish.name, price: extras.price ?? dish.price })
    } else {
      setToast({
        name: dish.name,
        price: extras.price ?? dish.price,
        image: extras.image || dish.image || '/images/dish-detail-thali.jpg',
      })
    }
  }

  function updateQty(key, qty) {
    if (qty <= 0) {
      setItems((prev) => prev.filter((item) => item.key !== key))
      return
    }
    setItems((prev) => prev.map((item) => (item.key === key ? { ...item, qty } : item)))
  }

  function removeItem(key) {
    setItems((prev) => prev.filter((item) => item.key !== key))
  }

  function clearCart() {
    setItems([])
  }

  function placeOrder(payload) {
    const nextOrder = {
      ref: '#SS-1042',
      status: 'Placed',
      placedAt: new Date().toISOString(),
      ...payload,
    }
    setOrder(nextOrder)
    setItems([])
    return nextOrder
  }

  const totals = useMemo(() => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0)
    const tax = Math.round(subtotal * TAX_RATE * 100) / 100
    const delivery = subtotal > 0 ? DELIVERY_FEE : 0
    return {
      subtotal,
      tax,
      delivery,
      total: Math.round((subtotal + tax + delivery) * 100) / 100,
    }
  }, [items])

  const itemCount = items.reduce((sum, item) => sum + item.qty, 0)

  const value = {
    items,
    totals,
    itemCount,
    order,
    toast,
    quick,
    bagOpen,
    addItem,
    updateQty,
    removeItem,
    clearCart,
    placeOrder,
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
