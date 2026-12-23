import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { ShopProvider } from '../../../frontend/src/context/ShopContext.jsx'
import Navbar from '../../../frontend/src/components/Navbar.jsx'

describe('Navbar Component', () => {
  beforeEach(() => {
    render(
      <MemoryRouter>
        <ShopProvider>
          <Navbar />
        </ShopProvider>
      </MemoryRouter>,
    )
  })

  it('renders the brand logo', () => {
    const logo = screen.getByRole('link', { name: /AANGAN home/i })
    expect(logo).toBeInTheDocument()
  })

  it('contains a link to the menu', () => {
    const link = screen.getByRole('link', { name: /our menu/i })
    expect(link).toBeInTheDocument()
  })

  it('renders the view bag button', () => {
    const button = screen.getByRole('button', { name: /view bag/i })
    expect(button).toBeInTheDocument()
  })
})
