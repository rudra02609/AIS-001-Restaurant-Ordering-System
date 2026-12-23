import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ShopProvider } from '../../../frontend/src/context/ShopContext.jsx'
import OrderPlaced from '../../../frontend/src/pages/OrderPlaced.jsx'

const TOKEN = 'orderPlacedTrackingToken1234567890'

function rawOrder(status, overrides = {}) {
  return {
    id: 'order-1',
    reference: 'AIS-20261223-348D65DD',
    status,
    orderType: 'DELIVERY',
    customer: { name: 'Anaya Patel', phone: '9000000000' },
    deliveryAddress: '24 Banyan Lane, Navrangpura, Ahmedabad 380009',
    subtotal: 149,
    taxAmount: 7.45,
    deliveryFee: 21,
    total: 177.45,
    items: [
      {
        id: 'item-1',
        name: 'Fafda-Jalebi',
        variantName: null,
        unitPrice: 149,
        quantity: 1,
        lineTotal: 149,
      },
    ],
    payments: [{ id: 'pay-1', method: 'COD', status: 'PENDING' }],
    statusHistory: [],
    createdAt: '2026-12-23T10:35:54.662Z',
    updatedAt: '2026-12-23T10:35:54.662Z',
    ...overrides,
  }
}

function uiOrder(status, overrides = {}) {
  return {
    id: 'order-1',
    ref: 'AIS-20261223-348D65DD',
    status,
    fulfillment: overrides.fulfillment || 'delivery',
    payment: 'cod',
    paymentStatus: 'PENDING',
    customer: 'Anaya Patel',
    phone: '9000000000',
    items: [{ name: 'Fafda-Jalebi', qty: 1, price: 149 }],
    subtotal: 149,
    tax: 7.45,
    delivery: 21,
    total: 177.45,
    address: overrides.fulfillment === 'pickup' ? 'AANGAN, Navrangpura' : '24 Banyan Lane, Navrangpura, Ahmedabad 380009',
    trackingToken: TOKEN,
    createdAt: '2026-12-23T10:35:54.662Z',
  }
}

function okResponse(data) {
  return {
    ok: true,
    status: 200,
    json: async () => ({ success: true, data }),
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

function renderOrderPlaced(order) {
  localStorage.setItem('ais.trackingToken', TOKEN)
  localStorage.setItem('ais.lastOrder', JSON.stringify(order))
  return render(
    <MemoryRouter>
      <ShopProvider>
        <OrderPlaced />
      </ShopProvider>
    </MemoryRouter>,
  )
}

describe('OrderPlaced page synchronization', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    localStorage.clear()
    global.fetch = vi.fn()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    localStorage.clear()
  })

  it('fetches immediately and polls until the order completes', async () => {
    fetch
      .mockResolvedValueOnce(okResponse(rawOrder('CONFIRMED')))
      .mockResolvedValueOnce(okResponse(rawOrder('OUT_FOR_DELIVERY')))
      .mockResolvedValueOnce(okResponse(rawOrder('COMPLETED')))

    renderOrderPlaced(uiOrder('PLACED'))
    expect(screen.getByRole('heading', { name: 'Order received.' })).toBeInTheDocument()
    await flush()

    expect(screen.getByRole('heading', { name: 'The kitchen has confirmed your order.' })).toBeInTheDocument()
    expect(screen.getAllByText('Confirmed').length).toBeGreaterThan(0)
    expect(screen.getByText('Delivery estimate · 30–40 min')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledWith(
      expect.stringContaining('/orders/track/'),
      expect.objectContaining({ cache: 'no-store' }),
    )

    await advance(3000)
    expect(screen.getByRole('heading', { name: 'Your order is on its way.' })).toBeInTheDocument()
    expect(screen.getAllByText('Out for delivery').length).toBeGreaterThan(1)

    await advance(3000)
    expect(screen.getByRole('heading', { name: 'Order completed. Enjoy every bite.' })).toBeInTheDocument()
    expect(screen.getByText('Thanks for ordering from AANGAN Gujarati Restaurant.')).toBeInTheDocument()

    const steps = document.querySelectorAll('.timeline__step')
    expect(steps).toHaveLength(5)
    expect(document.querySelectorAll('.timeline__step--done')).toHaveLength(5)
    expect(document.querySelectorAll('.timeline__step--active')).toHaveLength(0)

    await advance(9000)
    expect(fetch).toHaveBeenCalledTimes(3)
  })

  it('supports pickup statuses with pickup-specific timeline and copy', async () => {
    fetch
      .mockResolvedValueOnce(okResponse(rawOrder('READY_FOR_PICKUP', { orderType: 'PICKUP', deliveryAddress: null })))
      .mockResolvedValueOnce(okResponse(rawOrder('COMPLETED', { orderType: 'PICKUP', deliveryAddress: null })))

    renderOrderPlaced(uiOrder('PLACED', { fulfillment: 'pickup' }))
    await flush()

    expect(screen.getByRole('heading', { name: 'Your order is ready for pickup.' })).toBeInTheDocument()
    expect(screen.getByText('Pickup estimate · 15–25 min')).toBeInTheDocument()
    expect(screen.getAllByText('Ready for pickup').length).toBeGreaterThan(0)
    expect(screen.queryByText('Out for delivery')).not.toBeInTheDocument()

    await advance(3000)
    expect(screen.getByRole('heading', { name: 'Order completed. Enjoy every bite.' })).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledTimes(2)
  })

  it('shows cancelled orders and stops polling', async () => {
    fetch.mockResolvedValue(okResponse(rawOrder('CANCELLED')))

    renderOrderPlaced(uiOrder('PLACED'))
    await flush()

    expect(screen.getByRole('heading', { name: 'This order was cancelled.' })).toBeInTheDocument()
    expect(screen.getByText('Nothing further will happen with this order.')).toBeInTheDocument()
    expect(screen.getAllByText('Cancelled').length).toBeGreaterThan(0)

    await advance(9000)
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('keeps the last valid order during temporary failures and recovers', async () => {
    fetch
      .mockResolvedValueOnce(okResponse(rawOrder('PREPARING')))
      .mockRejectedValueOnce(new Error('network down'))
      .mockResolvedValueOnce(okResponse(rawOrder('COMPLETED')))

    renderOrderPlaced(uiOrder('PLACED'))
    await flush()
    expect(screen.getByRole('heading', { name: 'We’re preparing your order.' })).toBeInTheDocument()

    await advance(3000)
    expect(screen.getByRole('heading', { name: 'We’re preparing your order.' })).toBeInTheDocument()

    await advance(3000)
    expect(screen.getByRole('heading', { name: 'Order completed. Enjoy every bite.' })).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledTimes(3)
  })

  it('keeps the initial order visible if the first refresh fails', async () => {
    fetch.mockRejectedValueOnce(new Error('network down'))

    renderOrderPlaced(uiOrder('PLACED'))
    await flush()

    expect(screen.getByRole('heading', { name: 'Order received.' })).toBeInTheDocument()
    expect(screen.getAllByText('Placed').length).toBeGreaterThan(0)
  })

  it('cleans up polling when the page unmounts', async () => {
    fetch.mockResolvedValue(okResponse(rawOrder('CONFIRMED')))

    const view = renderOrderPlaced(uiOrder('PLACED'))
    await flush()
    expect(fetch).toHaveBeenCalledTimes(1)
    view.unmount()

    await advance(9000)
    expect(fetch).toHaveBeenCalledTimes(1)
  })
})
