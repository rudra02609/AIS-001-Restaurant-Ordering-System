import { apiFetch } from './client'
import { PICKUP_POINT } from './settings'

export { PICKUP_POINT }

const TRACKING_KEY = 'ais.trackingToken'
const LAST_ORDER_KEY = 'ais.lastOrder'

/** Maps an OrderStatus onto the 5-step timeline used by OrderTimeline. */
export const STATUS_STEP = {
  PLACED: 0,
  CONFIRMED: 1,
  PREPARING: 2,
  READY: 3,
  READY_FOR_PICKUP: 3,
  OUT_FOR_DELIVERY: 3,
  COMPLETED: 4,
  CANCELLED: 0,
}

export function statusLabel(status, fulfillment = 'delivery') {
  if (fulfillment === 'dine-in') {
    const dineInLabels = {
      PLACED: 'Awaiting Confirmation',
      CONFIRMED: 'Order Confirmed',
      PREPARING: 'Preparing Your Food',
      READY: 'Ready to Serve',
      COMPLETED: 'Order Served',
      CANCELLED: 'Not Confirmed',
    }
    return dineInLabels[status] || 'Awaiting Confirmation'
  }
  const labels = {
    PLACED: 'Placed',
    CONFIRMED: 'Confirmed',
    PREPARING: 'In progress',
    READY: 'Ready to serve',
    READY_FOR_PICKUP: 'Ready for pickup',
    OUT_FOR_DELIVERY: 'Out for delivery',
    COMPLETED: 'Completed',
    CANCELLED: 'Cancelled',
  }
  return labels[status] || 'Placed'
}

export function statusHeadline(status, fulfillment = 'delivery') {
  if (fulfillment === 'dine-in') {
    const dineInHeadlines = {
      PLACED: 'Your order is awaiting confirmation.',
      CONFIRMED: 'The kitchen has confirmed your order.',
      PREPARING: 'We’re freshly preparing your food.',
      READY: 'Your food is ready to be served.',
      COMPLETED: 'Your order has been served. Enjoy every bite!',
      CANCELLED: 'Your order could not be confirmed.',
    }
    return dineInHeadlines[status] || dineInHeadlines.PLACED
  }
  const headlines = {
    PLACED: 'We’ve received your order.',
    CONFIRMED: 'The kitchen has confirmed your order.',
    PREPARING: 'We’re preparing your order.',
    READY: 'Your food is ready to be served.',
    READY_FOR_PICKUP: 'Your order is ready for pickup.',
    OUT_FOR_DELIVERY: 'Your order is on its way.',
    COMPLETED: 'Order completed. Enjoy every bite.',
    CANCELLED: 'This order was cancelled.',
  }
  return headlines[status] || headlines.PLACED
}

export function statusBannerText(status, fulfillment = 'delivery', tableNumber = null, rejectionReason = null) {
  if (status === 'COMPLETED') {
    return fulfillment === 'dine-in'
      ? 'Please request your bill when you are ready. Thank you for dining with AANGAN.'
      : 'Thanks for ordering from AANGAN Gujarati Restaurant.'
  }
  if (status === 'CANCELLED') {
    if (fulfillment === 'dine-in') {
      const base = 'Your order could not be confirmed. Please contact our restaurant staff.'
      return rejectionReason ? `${base} Reason: ${rejectionReason}` : base
    }
    return 'Nothing further will happen with this order.'
  }
  if (fulfillment === 'dine-in') {
    if (status === 'PLACED') {
      return 'Your order has been received and is awaiting confirmation from our restaurant staff.'
    }
    return tableNumber
      ? `Dine-in · Table ${tableNumber} · Pay at Restaurant`
      : 'Dine-in · Served fresh to your table · Pay at Restaurant'
  }
  return fulfillment === 'pickup'
    ? 'Pickup estimate · 15–25 min'
    : 'Delivery estimate · 30–40 min'
}

function mapFulfillment(orderType) {
  if (orderType === 'DINE_IN') return 'dine-in'
  if (orderType === 'PICKUP') return 'pickup'
  return 'delivery'
}

/** Converts the API order payload into the shape OrderDetails renders. */
export function toUiOrder(order) {
  const payment = order.payments?.[0]
  const fulfillment = mapFulfillment(order.orderType)
  const tableNumber = order.table?.number || null
  const cancelEntry = (order.statusHistory || [])
    .slice()
    .reverse()
    .find((entry) => entry.status === 'CANCELLED' && entry.note && entry.note !== 'Status changed to CANCELLED')
  return {
    id: order.id,
    ref: order.reference,
    status: order.status,
    fulfillment,
    tableNumber,
    rejectionReason: cancelEntry?.note || null,
    payment:
      fulfillment === 'dine-in'
        ? 'restaurant'
        : payment?.method === 'SANDBOX_ONLINE'
          ? 'online'
          : 'cod',
    paymentStatus: payment?.status || order.invoice?.status || null,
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
    address:
      fulfillment === 'dine-in'
        ? tableNumber
          ? `Table ${tableNumber}`
          : 'Dine-in table'
        : order.deliveryAddress || PICKUP_POINT.detail,
    trackingToken: order.trackingToken || null,
    createdAt: order.createdAt,
  }
}

export async function fetchDineInTables() {
  return apiFetch('/dine-in/tables', { cache: 'no-store' })
}

export async function createDineInOrder(form) {
  return apiFetch('/dine-in/orders', {
    method: 'POST',
    cartToken: form.cartToken || undefined,
    body: {
      tableId: form.tableId,
      customerName: form.customerName,
      customerPhone: form.customerPhone,
      ...(form.notes ? { notes: form.notes } : {}),
      ...(form.cartToken ? { cartToken: form.cartToken } : {}),
    },
  })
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

export async function fetchTrackedOrder(trackingToken, { signal } = {}) {
  const order = await apiFetch(`/orders/track/${encodeURIComponent(trackingToken)}`, {
    signal,
    cache: 'no-store',
  })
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
