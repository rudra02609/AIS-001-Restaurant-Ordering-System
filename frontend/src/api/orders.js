import { apiFetch } from './client'

export const PICKUP_POINT = {
  title: 'Sona & Sons · Ahmedabad',
  detail: '12 Sona Lane, Navrangpura · Demo location',
}

const TRACKING_KEY = 'ais.trackingToken'
const LAST_ORDER_KEY = 'ais.lastOrder'

/** Maps an OrderStatus onto the 5-step timeline used by OrderTimeline. */
export const STATUS_STEP = {
  PLACED: 0,
  CONFIRMED: 1,
  PREPARING: 2,
  READY_FOR_PICKUP: 3,
  OUT_FOR_DELIVERY: 3,
  COMPLETED: 4,
  CANCELLED: 0,
}

export function statusLabel(status) {
  const labels = {
    PLACED: 'Placed',
    CONFIRMED: 'Confirmed',
    PREPARING: 'In progress',
    READY_FOR_PICKUP: 'Ready for pickup',
    OUT_FOR_DELIVERY: 'Out for delivery',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
  }
  return labels[status] || 'Placed'
}

export function statusHeadline(status) {
  const headlines = {
    PLACED: 'We’ve received your order.',
    CONFIRMED: 'The kitchen has confirmed your order.',
    PREPARING: 'We’re preparing your order.',
    READY_FOR_PICKUP: 'Your order is ready for pickup.',
    OUT_FOR_DELIVERY: 'Your order is on its way.',
    COMPLETED: 'Order completed. Enjoy every bite.',
    CANCELLED: 'This order was cancelled.',
  }
  return headlines[status] || headlines.PLACED
}

/** Converts the API order payload into the shape OrderDetails renders. */
export function toUiOrder(order) {
  const payment = order.payments?.[0]
  return {
    id: order.id,
    ref: order.reference,
    status: order.status,
    fulfillment: order.orderType === 'PICKUP' ? 'pickup' : 'delivery',
    payment: payment?.method === 'SANDBOX_ONLINE' ? 'online' : 'cod',
    paymentStatus: payment?.status || null,
    customer: order.customer?.name || '',
    phone: order.customer?.phone || '',
    items: (order.items || []).map((item) => ({
      name: item.variantName ? `${item.name} (${item.variantName})` : item.name,
      qty: item.quantity,
      price: item.unitPrice,
    })),
    subtotal: order.subtotal,
    tax: order.taxAmount,
    delivery: order.deliveryFee,
    total: order.total,
    address: order.deliveryAddress || PICKUP_POINT.detail,
    trackingToken: order.trackingToken || null,
    createdAt: order.createdAt,
  }
}

export async function createOrder(form) {
  const order = await apiFetch('/orders', {
    method: 'POST',
    cartToken: form.cartToken || undefined,
    body: {
      customerName: form.customerName,
      customerPhone: form.customerPhone,
      orderType: setOrderType(form.orderType),
      ...(form.deliveryAddress ? { deliveryAddress: form.deliveryAddress } : {}),
      ...(form.notes ? { notes: form.notes } : {}),
      paymentMethod: form.paymentMethod || 'COD',
      ...(form.cartToken ? { cartToken: form.cartToken } : {}),
    },
  })
  return order
}

function setOrderType(value) {
  return value === 'pickup' || value === 'PICKUP' ? 'PICKUP' : 'DELIVERY'
}

export async function confirmSandboxPayment({ paymentId, trackingToken, outcome = 'SUCCESS' }) {
  return apiFetch('/payments/sandbox/confirm', {
    method: 'POST',
    body: { paymentId, trackingToken, outcome },
  })
}

export async function fetchTrackedOrder(trackingToken) {
  const order = await apiFetch(`/orders/track/${encodeURIComponent(trackingToken)}`)
  return toUiOrder(order)
}

export function saveTrackingToken(token) {
  if (token) localStorage.setItem(TRACKING_KEY, token)
}

export function readTrackingToken() {
  return localStorage.getItem(TRACKING_KEY) || ''
}

export function saveLastOrder(order) {
  if (order) localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(order))
}

export function readLastOrder() {
  try {
    const raw = localStorage.getItem(LAST_ORDER_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}
