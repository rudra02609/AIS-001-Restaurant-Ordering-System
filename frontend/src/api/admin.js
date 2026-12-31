import { apiFetch } from './client'

const TOKEN_KEY = 'ais.adminToken'

export function getAdminToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}

export function setAdminToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export function isAdminAuthenticated() {
  return Boolean(getAdminToken())
}

function adminFetch(path, options = {}) {
  const token = getAdminToken()
  if (!token) {
    throw new Error('No admin token found. Please log in.')
  }
  return apiFetch(path, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${token}`,
    },
  })
}

/** Admin Authentication */
export async function adminLogin(email, password) {
  const response = await apiFetch('/admin/auth/login', {
    method: 'POST',
    body: { email, password },
  })
  if (response.token) {
    setAdminToken(response.token)
  }
  return response
}

function buildQuery(params = {}) {
  const clean = Object.entries(params).filter(([, value]) => value !== undefined && value !== null && value !== '')
  return new URLSearchParams(clean).toString()
}

export async function adminLogout() {
  try {
    if (getAdminToken()) {
      await adminFetch('/admin/auth/logout', { method: 'POST' })
    }
  } finally {
    setAdminToken('')
  }
}

export async function getAdminProfile() {
  return adminFetch('/admin/auth/me')
}

/** Analytics */
export async function getAnalyticsOverview() {
  return adminFetch('/admin/analytics/overview')
}

export async function getPopularItems(params = {}) {
  const query = buildQuery(params)
  return adminFetch(`/admin/analytics/popular-items${query ? `?${query}` : ''}`)
}

/** Orders */
export async function listAdminOrders(params = {}) {
  const query = buildQuery(params)
  return adminFetch(`/admin/orders${query ? `?${query}` : ''}`)
}

export async function getAdminOrder(orderId) {
  return adminFetch(`/admin/orders/${orderId}`)
}

export async function updateOrderStatus(orderId, status) {
  return adminFetch(`/admin/orders/${orderId}/status`, {
    method: 'PATCH',
    body: { status },
  })
}

export async function cancelOrder(orderId, note = '') {
  return adminFetch(`/admin/orders/${orderId}/cancel`, {
    method: 'POST',
    body: note ? { note } : {},
  })
}

export async function updatePaymentStatus(paymentId, status) {
  return adminFetch(`/admin/orders/payments/${paymentId}`, {
    method: 'PATCH',
    body: { status },
  })
}

/** Menu Management - Categories */
export async function listAdminCategories() {
  return adminFetch('/admin/menu/categories')
}

export async function createCategory(data) {
  return adminFetch('/admin/menu/categories', {
    method: 'POST',
    body: data,
  })
}

export async function updateCategory(categoryId, data) {
  return adminFetch(`/admin/menu/categories/${categoryId}`, {
    method: 'PATCH',
    body: data,
  })
}

export async function deleteCategory(categoryId) {
  return adminFetch(`/admin/menu/categories/${categoryId}`, {
    method: 'DELETE',
  })
}

/** Menu Management - Items */
export async function listAdminMenuItems(params = {}) {
  const query = buildQuery(params)
  return adminFetch(`/admin/menu/items${query ? `?${query}` : ''}`)
}

export async function getAdminMenuItem(itemId) {
  return adminFetch(`/admin/menu/items/${itemId}`)
}

export async function createMenuItem(data) {
  return adminFetch('/admin/menu/items', {
    method: 'POST',
    body: data,
  })
}

export async function updateMenuItem(itemId, data) {
  return adminFetch(`/admin/menu/items/${itemId}`, {
    method: 'PATCH',
    body: data,
  })
}

export async function deleteMenuItem(itemId) {
  return adminFetch(`/admin/menu/items/${itemId}`, {
    method: 'DELETE',
  })
}

export async function toggleItemAvailability(itemId, isAvailable) {
  return adminFetch(`/admin/menu/items/${itemId}/availability`, {
    method: 'PATCH',
    body: { isAvailable },
  })
}

/** Menu Management - Variants */
export async function createVariant(itemId, data) {
  return adminFetch(`/admin/menu/items/${itemId}/variants`, {
    method: 'POST',
    body: data,
  })
}

export async function updateVariant(variantId, data) {
  return adminFetch(`/admin/menu/variants/${variantId}`, {
    method: 'PATCH',
    body: data,
  })
}

export async function deleteVariant(variantId) {
  return adminFetch(`/admin/menu/variants/${variantId}`, {
    method: 'DELETE',
  })
}

/** Menu Management - Add-ons */
export async function listAdminAddOns() {
  return adminFetch('/admin/menu/add-ons')
}

export async function createAddOn(data) {
  return adminFetch('/admin/menu/add-ons', {
    method: 'POST',
    body: data,
  })
}

export async function updateAddOn(addOnId, data) {
  return adminFetch(`/admin/menu/add-ons/${addOnId}`, {
    method: 'PATCH',
    body: data,
  })
}

export async function deleteAddOn(addOnId) {
  return adminFetch(`/admin/menu/add-ons/${addOnId}`, {
    method: 'DELETE',
  })
}

/** POS - Tables */
export async function listAdminTables(params = {}) {
  const query = buildQuery(params)
  return adminFetch(`/admin/tables${query ? `?${query}` : ''}`)
}

export async function getAdminTable(tableId) {
  return adminFetch(`/admin/tables/${tableId}`)
}

export async function createAdminTable(data) {
  return adminFetch('/admin/tables', {
    method: 'POST',
    body: data,
  })
}

export async function updateAdminTable(tableId, data) {
  return adminFetch(`/admin/tables/${tableId}`, {
    method: 'PATCH',
    body: data,
  })
}

export async function setAdminTableStatus(tableId, status) {
  return adminFetch(`/admin/tables/${tableId}/status`, {
    method: 'PATCH',
    body: { status },
  })
}

export async function archiveAdminTable(tableId) {
  return adminFetch(`/admin/tables/${tableId}/archive`, { method: 'POST' })
}

export async function restoreAdminTable(tableId) {
  return adminFetch(`/admin/tables/${tableId}/restore`, { method: 'POST' })
}

/** POS - Table sessions */
export async function startTableSession(tableId) {
  return adminFetch('/admin/table-sessions', {
    method: 'POST',
    body: { tableId },
  })
}

export async function closeTableSession(sessionId) {
  return adminFetch(`/admin/table-sessions/${sessionId}/close`, { method: 'POST' })
}

/** POS - Dine-in orders */
export async function createDineInOrder(data) {
  return adminFetch('/admin/dine-in/orders', {
    method: 'POST',
    body: data,
  })
}

/** POS - Live queue */
export async function getAdminOrderQueue(params = {}) {
  const query = buildQuery(params)
  return adminFetch(`/admin/order-queue${query ? `?${query}` : ''}`)
}

/** POS - Billing */
export async function generateSessionInvoice(sessionId) {
  return adminFetch(`/admin/billing/sessions/${sessionId}/generate`, { method: 'POST' })
}

export async function listAdminInvoices(params = {}) {
  const query = buildQuery(params)
  return adminFetch(`/admin/billing/invoices${query ? `?${query}` : ''}`)
}

export async function getAdminInvoice(invoiceId) {
  return adminFetch(`/admin/billing/invoices/${invoiceId}`)
}

export async function voidAdminInvoice(invoiceId, reason = '') {
  return adminFetch(`/admin/billing/invoices/${invoiceId}/void`, {
    method: 'POST',
    body: reason ? { reason } : {},
  })
}

export async function recordAdminInvoicePayment(invoiceId, data) {
  return adminFetch(`/admin/billing/invoices/${invoiceId}/payment`, {
    method: 'POST',
    body: data,
  })
}

/** Settings */
export async function getAdminSettings() {
  return adminFetch('/admin/settings')
}

export async function updateAdminSettings(data) {
  return adminFetch('/admin/settings', {
    method: 'PATCH',
    body: data,
  })
}
