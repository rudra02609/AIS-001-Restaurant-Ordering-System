import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { statusBannerText, statusHeadline, statusLabel, toUiOrder } from '../../../frontend/src/api/orders'
import { OrderDetails, OrderTimeline } from '../../../frontend/src/components/OrderBlocks.jsx'

describe('dine-in order formatting and tracking components', () => {
  it('maps DINE_IN API payloads cleanly including awaiting approval and rejection', () => {
    const pending = toUiOrder({
      id: 'ord-1',
      reference: 'AIS-20261231-TEST',
      status: 'PLACED',
      orderType: 'DINE_IN',
      table: { id: 'tbl-1', number: 'T4', capacity: 4 },
      customer: { name: 'Riya Shah', phone: '9876543210' },
      items: [{ name: 'Nylon Khaman', variantName: null, quantity: 2, unitPrice: 120 }],
      subtotal: 240,
      taxAmount: 12,
      deliveryFee: 0,
      total: 252,
      payments: [],
      trackingToken: 'tok-1234567890123456789012',
    })

    expect(pending.fulfillment).toBe('dine-in')
    expect(pending.tableNumber).toBe('T4')
    expect(pending.payment).toBe('restaurant')
    expect(pending.address).toBe('Table T4')
    expect(statusLabel('PLACED', 'dine-in')).toBe('Awaiting Confirmation')
    expect(statusLabel('CONFIRMED', 'dine-in')).toBe('Order Confirmed')
    expect(statusLabel('PREPARING', 'dine-in')).toBe('Preparing Your Food')
    expect(statusLabel('READY', 'dine-in')).toBe('Ready to Serve')
    expect(statusLabel('COMPLETED', 'dine-in')).toBe('Order Served')
    expect(statusLabel('CANCELLED', 'dine-in')).toBe('Not Confirmed')
    expect(statusBannerText('PLACED', 'dine-in', 'T4')).toBe(
      'Your order has been received and is awaiting confirmation from our restaurant staff.',
    )
    expect(statusBannerText('CANCELLED', 'dine-in', 'T4', 'Guest left')).toContain(
      'Your order could not be confirmed. Please contact our restaurant staff.',
    )
    expect(statusBannerText('CANCELLED', 'dine-in', 'T4', 'Guest left')).toContain('Guest left')
    expect(statusHeadline('READY', 'dine-in')).toContain('ready to be served')
  })

  it('renders dine-in timeline and order details without access codes or delivery text', () => {
    const order = {
      fulfillment: 'dine-in',
      tableNumber: 'T4',
      payment: 'restaurant',
      items: [{ name: 'Nylon Khaman', qty: 2, price: 120 }],
      subtotal: 240,
      tax: 12,
      delivery: 0,
      total: 252,
      address: 'Table T4',
    }
    render(
      <MemoryRouter>
        <OrderTimeline current={0} status="PLACED" fulfillment="dine-in" />
        <OrderDetails order={order} />
      </MemoryRouter>,
    )

    expect(screen.getByText('Awaiting Confirmation')).toBeTruthy()
    expect(screen.getByText('Ready to Serve')).toBeTruthy()
    expect(screen.getByText('Order Served')).toBeTruthy()
    expect(screen.getByText(/Dine-in · Table T4 · Pay at Restaurant/i)).toBeTruthy()
    expect(screen.getByText('Free')).toBeTruthy()
    expect(screen.queryByText(/courier/i)).toBeNull()
    expect(screen.queryByText(/access code/i)).toBeNull()
  })
})
