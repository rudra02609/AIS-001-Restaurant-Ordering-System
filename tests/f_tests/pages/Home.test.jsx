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
      </MemoryRouter>,
    )
  })

  it('renders hero section', () => {
    const hero = screen.getByRole('heading', { level: 1, name: /Good food/i })
    expect(hero).toBeInTheDocument()
  })

  it('displays menu categories', () => {
    const category = screen.getByText('Gujarati Nasta')
    expect(category).toBeInTheDocument()
  })

  it('contains call to action buttons', () => {
    const cta = screen.getByRole('link', { name: /order now/i })
    expect(cta).toBeInTheDocument()
  })
})
