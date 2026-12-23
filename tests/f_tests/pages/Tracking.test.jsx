import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ShopProvider } from '../../../frontend/src/context/ShopContext.jsx'
import Tracking from '../../../frontend/src/pages/Tracking.jsx'

const TOKEN = 'rLg9hsNeLFK7Bz1anyy82Ua9qZiuTBTAdqA8Z7ss9W8'

function trackedOrder(status, overrides = {}) {
  return {
    id: 'order-1',
    reference: 'AIS-20261223-C243F308',
    status,
    orderType: 'DELIVERY',
    customer: { name: 'Tracking Customer', phone: '9876543210' },
    deliveryAddress: '24 Banyan Lane, Navrangpura, Ahmedabad 380009',
    notes: null,
    subtotal: 298,
    taxAmount: 14.9,
    deliveryFee: 45,
    total: 357.9,
    currency: 'INR',
    items: [
      {
        id: 'item-1',
        name: 'Khandvi',
        variantName: null,
        unitPrice: 149,
        quantity: 2,
        lineTotal: 298,
        instructions: null,
        addOns: [],
      },
    ],
    payments: [{ id: 'pay-1', method: 'SANDBOX_ONLINE', status: 'PAID' }],
    statusHistory: [],
    createdAt: '2026-12-23T10:35:54.662Z',
    updatedAt: '2026-12-23T10:35:54.662Z',
    ...overrides,
  }
}

function okResponse(data) {
  return {
    ok: true,
    status: 200,
    json: async () => ({ success: true, data }),
  }
}

function errorResponse(status, message) {
  return {
    ok: false,
    status,
    json: async () => ({ success: false, error: { code: 'HTTP_' + status, message } }),
  }
}

async function flush() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
}

async function advance(ms) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

function renderTracking() {
  return render(
    <MemoryRouter>
      <ShopProvider>
        <Tracking />
      </ShopProvider>
    </MemoryRouter>,
  )
}

describe('Tracking page synchronization', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    localStorage.setItem('ais.trackingToken', TOKEN)
    global.fetch = vi.fn()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('polls automatically and updates the banner, badge and timeline', async () => {
    fetch
      .mockResolvedValueOnce(okResponse(trackedOrder('PREPARING')))
      .mockResolvedValueOnce(okResponse(trackedOrder('COMPLETED')))

    renderTracking()
    await flush()

    expect(screen.getByRole('heading', { name: 'We’re preparing your order.' })).toBeInTheDocument()
    expect(screen.getByText('In progress')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/orders/track/'),
      expect.objectContaining({ cache: 'no-store' }),
    )

    await advance(3000)

    expect(screen.getByRole('heading', { name: 'Order completed. Enjoy every bite.' })).toBeInTheDocument()
    expect(screen.getAllByText('Completed').length).toBeGreaterThan(0)
    expect(screen.queryByText('In progress')).not.toBeInTheDocument()
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('stops polling once the order is completed', async () => {
    fetch.mockResolvedValue(okResponse(trackedOrder('COMPLETED')))

    renderTracking()
    await flush()
    expect(fetch).toHaveBeenCalledTimes(1)

    await advance(9000)
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('renders a pickup timeline without an out-for-delivery step', async () => {
    fetch.mockResolvedValueOnce(
      okResponse(trackedOrder('READY_FOR_PICKUP', { orderType: 'PICKUP', deliveryAddress: null })),
    )

    renderTracking()
    await flush()

    expect(screen.getByRole('heading', { name: 'Your order is ready for pickup.' })).toBeInTheDocument()
    expect(screen.getAllByText('Ready for pickup').length).toBeGreaterThan(0)
    expect(screen.queryByText('Out for delivery')).not.toBeInTheDocument()
  })

  it('clearly shows cancelled orders and stops polling', async () => {
    fetch.mockResolvedValue(okResponse(trackedOrder('CANCELLED')))

    renderTracking()
    await flush()

    expect(screen.getByRole('heading', { name: 'This order was cancelled.' })).toBeInTheDocument()
    expect(screen.getAllByText('Cancelled').length).toBeGreaterThan(0)
    await advance(9000)
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('keeps the last order during temporary failures and recovers', async () => {
    fetch
      .mockResolvedValueOnce(okResponse(trackedOrder('CONFIRMED')))
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValueOnce(okResponse(trackedOrder('COMPLETED')))

    renderTracking()
    await flush()
    expect(screen.getByRole('heading', { name: 'The kitchen has confirmed your order.' })).toBeInTheDocument()

    await advance(3000)
    expect(screen.getByRole('heading', { name: 'The kitchen has confirmed your order.' })).toBeInTheDocument()
    expect(screen.queryByText('Fetching your order…')).not.toBeInTheDocument()

    await advance(3000)
    expect(screen.getByRole('heading', { name: 'Order completed. Enjoy every bite.' })).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledTimes(3)
  })

  it('handles an invalid tracking token without polling', async () => {
    fetch.mockResolvedValueOnce(errorResponse(404, 'Order not found'))

    renderTracking()
    await flush()

    expect(screen.getByRole('heading', { name: 'We couldn’t load that order.' })).toBeInTheDocument()
    expect(screen.getByText('Order not found')).toBeInTheDocument()
    await advance(9000)
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('cleans up polling when the page unmounts', async () => {
    fetch.mockResolvedValue(okResponse(trackedOrder('CONFIRMED')))

    const view = renderTracking()
    await flush()
    expect(fetch).toHaveBeenCalledTimes(1)
    view.unmount()

    await advance(9000)
    expect(fetch).toHaveBeenCalledTimes(1)
  })
})
