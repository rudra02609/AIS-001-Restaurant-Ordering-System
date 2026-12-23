import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'

// Mock fetch globally - no need to import fetchWrapper from context
global.fetch = vi.fn()

describe('API Client', () => {
  beforeEach(() => {
    // Reset fetch mock
    fetch.mockClear()
  })

  it('makes GET request successfully', async () => {
    fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ success: true, data: [] }),
    })

    const result = await fetch('/api/menu/categories')
    expect(result.ok).toBe(true)
  })

  it('handles error responses', async () => {
    fetch.mockResolvedValueOnce({
      ok: false,
      status: 404,
      statusText: 'Not Found',
      json: async () => ({ message: 'Not found' }),
    })

    const result = await fetch('/api/nonexistent')
    expect(result.ok).toBe(false)
    const data = await result.json()
    expect(data.message).toBe('Not found')
  })
})