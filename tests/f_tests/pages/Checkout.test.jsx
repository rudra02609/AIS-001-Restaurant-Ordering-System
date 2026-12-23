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
      </MemoryRouter>,
    )
  })

  it('renders the checkout heading', () => {
    const heading = screen.getByRole('heading', { level: 1, name: 'Checkout' })
    expect(heading).toBeInTheDocument()
  })

  it('shows the empty-bag message when the cart has no items', () => {
    const message = screen.getByText(/Nothing to check out yet/i)
    expect(message).toBeInTheDocument()
  })

  it('contains a link back to the menu', () => {
    const link = screen.getByRole('link', { name: /browse the menu/i })
    expect(link).toBeInTheDocument()
  })
})
