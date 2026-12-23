/**
 * Shared test utilities and helpers for frontend tests.
 * Provides consistent wrapper components and import paths.
 */

// Export commonly used providers and routers for use in test files
export { MemoryRouter } from 'react-router-dom'
export { ShopProvider } from '../frontend/src/context/ShopContext.jsx'
export { MenuProvider } from '../frontend/src/context/MenuContext.jsx'
export { AdminProvider } from '../frontend/src/context/AdminContext.jsx'

// Mock fetch helper for API tests
export const mockFetch = (overrides) => {
  const defaultResponse = {
    ok: true,
    json: async () => ({ success: true }),
    ...overrides,
  }
  return defaultResponse
}