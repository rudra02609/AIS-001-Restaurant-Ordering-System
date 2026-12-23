import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { SiteFooter } from '../../../frontend/src/components/Footer.jsx'

describe('Footer Component', () => {
  beforeEach(() => {
    render(
      <MemoryRouter>
        <SiteFooter />
      </MemoryRouter>,
    )
  })

  it('renders footer brand text', () => {
    const text = screen.getByText(/Fictional restaurant demo/i)
    expect(text).toBeInTheDocument()
  })

  it('contains location information', () => {
    const location = screen.getByText(/Ahmedabad/)
    expect(location).toBeInTheDocument()
  })

  it('contains a navigation link to the menu', () => {
    const link = screen.getByRole('link', { name: /our menu/i })
    expect(link).toBeInTheDocument()
  })
})
