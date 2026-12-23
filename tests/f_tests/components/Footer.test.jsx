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
    const heading = screen.getByRole('heading', { level: 2, name: /see you in ahmedabad/i })
    expect(heading).toBeInTheDocument()
  })

  it('contains location information', () => {
    const location = screen.getByText('Navrangpura, Ahmedabad, Gujarat')
    expect(location).toBeInTheDocument()
  })

  it('contains a directions link', () => {
    const link = screen.getByRole('link', { name: /get directions/i })
    expect(link).toHaveAttribute('href', expect.stringContaining('google.com/maps'))
  })
})
