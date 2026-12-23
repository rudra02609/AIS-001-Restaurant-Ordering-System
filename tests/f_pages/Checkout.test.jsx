import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ShopProvider } from '../../../frontend/src/context/ShopContext.jsx'
import Checkout from '../../../frontend/src/pages/Checkout.jsx'

describe('Checkout Page', () => {
  beforeEach(() => {
    render(
      <MemoryRouter>
        <ShopProvider>
          <Checkout />
        </ShopProvider>
      </MemoryRouter>
    )
  })

  it('renders checkout form', () => {
    const form = screen.getByRole('form')
    expect(form).toBeInTheDocument()
  })

  it('contains customer information fields', () => {
    const nameInput = screen.getByLabelText(/customer name|name/i)
    const phoneInput = screen.getByLabelText(/phone|mobile/i)
    expect(nameInput).toBeInTheDocument()
    expect(phoneInput).toBeInTheDocument()
  })

  it('contains order type selection', () => {
    const radioButtons = screen.getAllByRole('radio')
    expect(radioButtons.length).toBeGreaterThan(0)
  })
})