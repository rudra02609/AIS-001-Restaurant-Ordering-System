import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Billing from '../../../frontend/src/admin/Billing.jsx'
import {
  closeTableSession,
  getAdminInvoice,
  listAdminInvoices,
  recordAdminInvoicePayment,
} from '../../../frontend/src/api/admin.js'
import { downloadInvoicePdf, printInvoice } from '../../../frontend/src/admin/pos/invoicePdf.js'

vi.mock('../../../frontend/src/api/admin.js', () => ({
  closeTableSession: vi.fn(),
  getAdminInvoice: vi.fn(),
  listAdminInvoices: vi.fn(),
  recordAdminInvoicePayment: vi.fn(),
  voidAdminInvoice: vi.fn(),
}))

vi.mock('../../../frontend/src/admin/pos/invoicePdf.js', () => ({
  downloadInvoicePdf: vi.fn(),
  printInvoice: vi.fn(),
}))

function makeInvoice(overrides = {}) {
  return {
    id: 'inv-1',
    invoiceNumber: 'INV-20261231-ABC',
    status: 'UNPAID',
    sessionId: 'sess-1',
    sessionStatus: 'ACTIVE',
    sessionStartedAt: '2026-12-31T10:00:00.000Z',
    table: { id: 'table-1', number: 'T4', capacity: 4 },
    orders: [{ id: 'order-1', reference: 'AIS-20261231-001', status: 'COMPLETED', total: 273 }],
    items: [
      {
        id: 'item-1',
        orderId: 'order-1',
        orderReference: 'AIS-20261231-001',
        menuItemId: 'menu-1',
        name: 'Dhokla',
        variantName: 'Plate',
        unitPrice: 120,
        quantity: 2,
        lineTotal: 240,
        instructions: 'Less spicy',
        addOns: [{ id: 'addon-1', name: 'Chutney', price: 20 }],
      },
    ],
    subtotal: 260,
    taxAmount: 13,
    discountAmount: 0,
    total: 273,
    taxPercent: 5,
    currency: 'INR',
    restaurant: {
      name: 'AANGAN Gujarati Restaurant',
      phone: '9000000000',
      email: 'hello@aangan.local',
      address: 'Navrangpura, Ahmedabad',
      logoUrl: '/logo/aangan-logo-emerald-gold.png',
    },
    payments: [],
    createdAt: '2026-12-31T10:15:00.000Z',
    updatedAt: '2026-12-31T10:15:00.000Z',
    paidAt: null,
    voidReason: null,
    ...overrides,
  }
}

function renderBilling() {
  return render(
    <MemoryRouter initialEntries={['/admin/billing?invoiceId=inv-1']}>
      <Billing />
    </MemoryRouter>,
  )
}

describe('Billing page', () => {
  let currentInvoice

  beforeEach(() => {
    currentInvoice = makeInvoice()
    listAdminInvoices.mockImplementation(async () => [currentInvoice])
    getAdminInvoice.mockImplementation(async () => currentInvoice)
    recordAdminInvoicePayment.mockImplementation(async (_id, payment) => {
      currentInvoice = makeInvoice({
        status: 'PAID',
        payments: [
          {
            id: 'payment-1',
            method: payment.method,
            status: 'PAID',
            amount: payment.amount,
            createdAt: '2026-12-31T10:20:00.000Z',
            paidAt: '2026-12-31T10:20:00.000Z',
          },
        ],
        paidAt: '2026-12-31T10:20:00.000Z',
      })
      return currentInvoice
    })
    closeTableSession.mockImplementation(async () => {
      currentInvoice = { ...currentInvoice, sessionStatus: 'CLOSED' }
      return { id: 'sess-1', status: 'CLOSED' }
    })
    downloadInvoicePdf.mockResolvedValue()
  })

  afterEach(() => {
    vi.clearAllMocks()
  })

  it('shows invoice detail and supports print and PDF actions', async () => {
    renderBilling()

    expect(await screen.findByRole('heading', { name: 'INV-20261231-ABC' })).toBeInTheDocument()
    expect(screen.getByText('Dhokla')).toBeInTheDocument()
    expect(screen.getByText(/Less spicy/)).toBeInTheDocument()
    expect(screen.getAllByText('T4').length).toBeGreaterThan(0)
    expect(screen.queryByText('TT4')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Print/ }))
    expect(printInvoice).toHaveBeenCalledWith(expect.objectContaining({ id: 'inv-1' }))

    fireEvent.click(screen.getByRole('button', { name: /Download PDF/ }))
    await waitFor(() => {
      expect(downloadInvoicePdf).toHaveBeenCalledWith(expect.objectContaining({ id: 'inv-1' }))
    })
  })

  it('records full payment, closes the session and refreshes the bill', async () => {
    renderBilling()
    await screen.findByRole('heading', { name: 'INV-20261231-ABC' })

    fireEvent.click(screen.getByRole('button', { name: 'Record payment' }))
    fireEvent.click(screen.getByRole('button', { name: 'UPI' }))
    fireEvent.click(screen.getByRole('button', { name: /Record UPI payment/ }))

    await waitFor(() => {
      expect(recordAdminInvoicePayment).toHaveBeenCalledWith('inv-1', { method: 'UPI', amount: 273 })
    })
    expect(await screen.findByText(/paid by UPI/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Close session' }))
    fireEvent.click(screen.getByRole('button', { name: /Close and release table/ }))

    await waitFor(() => {
      expect(closeTableSession).toHaveBeenCalledWith('sess-1')
    })
    expect(await screen.findByText(/closed and marked available/)).toBeInTheDocument()
  })
})
