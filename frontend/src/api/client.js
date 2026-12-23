const API_BASE = (import.meta.env.VITE_API_URL || '/api/v1').replace(/\/+$/, '')

export class ApiError extends Error {
  constructor(message, { status = 0, code = 'REQUEST_FAILED', details } = {}) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export function getApiBase() {
  return API_BASE
}

/**
 * Calls the AIS-001 API and unwraps the `{ success, data | error }` envelope.
 * Throws an ApiError carrying the server message so callers can show it verbatim.
 */
export async function apiFetch(path, { method = 'GET', body, headers = {}, cartToken, signal, cache } = {}) {
  const requestHeaders = { Accept: 'application/json', ...headers }
  if (body !== undefined) requestHeaders['Content-Type'] = 'application/json'
  if (cartToken) requestHeaders['x-cart-token'] = cartToken

  let response
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers: requestHeaders,
      body: body === undefined ? undefined : JSON.stringify(body),
      signal,
      ...(cache ? { cache } : {}),
    })
  } catch {
    throw new ApiError('Could not reach the server. Check your connection and try again.', {
      status: 0,
      code: 'NETWORK_ERROR',
    })
  }

  let payload
  try {
    payload = await response.json()
  } catch {
    payload = null
  }

  if (!response.ok || payload?.success === false) {
    const error = payload?.error || {}
    throw new ApiError(error.message || `Request failed (${response.status}).`, {
      status: response.status,
      code: error.code || `HTTP_${response.status}`,
      details: error.details,
    })
  }

  return payload?.data
}
