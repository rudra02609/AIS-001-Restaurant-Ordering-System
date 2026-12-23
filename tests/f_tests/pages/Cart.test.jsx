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
      </MemoryRouter>,
    )
  })

  it('renders cart title', () => {
    const title = screen.getByRole('heading', { level: 1, name: 'Your bag' })
    expect(title).toBeInTheDocument()
  })

  it('shows empty cart state when no items', () => {
    const emptyMessage = screen.getByText(/Nothing in your bag yet/i)
    expect(emptyMessage).toBeInTheDocument()
  })

  it('contains a link back to the menu', () => {
    const link = screen.getByRole('link', { name: /browse the menu/i })
    expect(link).toBeInTheDocument()
  })
})
