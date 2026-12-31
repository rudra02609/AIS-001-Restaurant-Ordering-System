export const ORDER_STATUS_LABELS = {
  PLACED: 'Placed',
  CONFIRMED: 'Confirmed',
  PREPARING: 'Preparing',
  READY: 'Ready to serve',
  READY_FOR_PICKUP: 'Ready for pickup',
  OUT_FOR_DELIVERY: 'Out for delivery',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
}

export const ORDER_STATUS_TONES = {
  PLACED: 'amber',
  CONFIRMED: 'blue',
  PREPARING: 'amber',
  READY: 'green',
  READY_FOR_PICKUP: 'green',
  OUT_FOR_DELIVERY: 'blue',
  COMPLETED: 'green',
  CANCELLED: 'red',
}

export const ORDER_TYPE_LABELS = {
  DINE_IN: 'Dine-in',
  PICKUP: 'Pickup',
  DELIVERY: 'Delivery',
}

export const TABLE_STATUS_LABELS = {
  AVAILABLE: 'Available',
  OCCUPIED: 'Occupied',
  BILL_PENDING: 'Bill pending',
  UNAVAILABLE: 'Unavailable',
}

export const TABLE_STATUS_TONES = {
  AVAILABLE: 'green',
  OCCUPIED: 'blue',
  BILL_PENDING: 'amber',
  UNAVAILABLE: 'red',
}

export const INVOICE_STATUS_LABELS = {
  UNPAID: 'Unpaid',
  PAID: 'Paid',
  VOID: 'Void',
}

export const INVOICE_STATUS_TONES = {
  UNPAID: 'amber',
  PAID: 'green',
  VOID: 'red',
}

export const PAYMENT_METHOD_LABELS = {
  CASH: 'Cash',
  UPI: 'UPI',
  CARD: 'Card',
  COD: 'Cash on delivery',
  SANDBOX_ONLINE: 'Sandbox online',
}

export const PAYMENT_STATUS_LABELS = {
  PENDING: 'Due',
  PAID: 'Paid',
  FAILED: 'Failed',
  REFUNDED: 'Refunded',
}

export const PAYMENT_STATUS_TONES = {
  PENDING: 'amber',
  PAID: 'green',
  FAILED: 'red',
  REFUNDED: 'red',
}

export function formatTime(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
  } catch {
    return ''
  }
}

export function formatDateTime(iso) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return ''
  }
}

export function formatOccupantTime(startedAt, fallbackMinutes = 0) {
  if (!startedAt) return `${fallbackMinutes} min`
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(startedAt).getTime()) / 60000))
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  const rest = minutes % 60
  return `${hours}h ${rest}m`
}

export function tableLabel(number) {
  const value = String(number ?? '').trim()
  if (!value) return '-'
  return /^t/i.test(value) ? value : `T${value}`
}

export function orderChannelLabel(order) {
  if (order.orderType === 'DINE_IN') {
    return order.table?.number ? `Dine-in / ${tableLabel(order.table.number)}` : 'Dine-in'
  }
  return ORDER_TYPE_LABELS[order.orderType] || order.orderType
}
