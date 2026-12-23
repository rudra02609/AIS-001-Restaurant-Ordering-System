import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ShopProvider } from '../../../frontend/src/context/ShopContext.jsx'
import Cart from '../../../frontend/src/pages/Cart.jsx'

describe('Cart Page', () => {
  beforeEach(() => {
    render(
      <MemoryRouter>
        <ShopProvider>
          <Cart />
        </ShopProvider>
      </MemoryRouter>
    )
  })

  it('renders cart title', () => {
    const title = screen.getByText('Your Cart')
    expect(title).toBeInTheDocument()
  })

  it('shows empty cart state when no items', () => {
    const emptyMessage = screen.getByText(/Your cart is empty|no items/i)
    expect(emptyMessage).toBeInTheDocument()
  })

  it('contains proceed to checkout button', () => {
    const button = screen.getByRole('button', { name: /proceed to checkout|checkout/i })
    expect(button).toBeInTheDocument()
  })
})