import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ShopProvider } from '../../../frontend/src/context/ShopContext.jsx'
import Home from '../../../frontend/src/pages/Home.jsx'

describe('Home Page', () => {
  beforeEach(() => {
    render(
      <MemoryRouter>
        <ShopProvider>
          <Home />
        </ShopProvider>
      </MemoryRouter>
    )
  })

  it('renders hero section', () => {
    const hero = screen.getByText(/Welcome to AIS Restaurant/)
    expect(hero).toBeInTheDocument()
  })

  it('displays menu categories', () => {
    const categories = screen.getByText(/Gujarati Nasta|Breakfast|Snacks/)
    expect(categories).toBeInTheDocument()
  })

  it('contains call to action buttons', () => {
    const buttons = screen.getByRole('button', { name: /order now|view menu/i })
    expect(buttons).toBeInTheDocument()
  })
})