import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import DishCard from '../../../frontend/src/components/DishCard.jsx'

describe('DishCard Component', () => {
  const mockDish = {
    slug: 'fafda-jalebi',
    name: 'Fafda-Jalebi',
    price: 120,
    description: 'Fresh fafda with jalebi',
    image: '/images/menu/fafda-jalebi.jpg',
    isAvailable: true,
    veg: true,
    popular: false,
  }

  beforeEach(() => {
    render(
      <MemoryRouter>
        <DishCard dish={mockDish} onAdd={() => {}} />
      </MemoryRouter>,
    )
  })

  it('renders dish name correctly', () => {
    const name = screen.getByText('Fafda-Jalebi')
    expect(name).toBeInTheDocument()
  })

  it('renders dish price correctly', () => {
    const price = screen.getByText('₹120')
    expect(price).toBeInTheDocument()
  })

  it('renders dish description', () => {
    const description = screen.getByText('Fresh fafda with jalebi')
    expect(description).toBeInTheDocument()
  })

  it('renders add to cart button', () => {
    const button = screen.getByRole('button', { name: /add to cart/i })
    expect(button).toBeInTheDocument()
  })
})
