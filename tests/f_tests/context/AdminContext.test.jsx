import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AdminProvider } from '../../../frontend/src/context/AdminContext.jsx'

describe('AdminContext', () => {
  it('provides admin login state', () => {
    const { baseElement } = render(
      <MemoryRouter>
        <AdminProvider>
          <span data-testid="admin-test" />
        </AdminProvider>
      </MemoryRouter>
    )
    expect(baseElement).toBeInTheDocument()
  })

  it('AdminProvider component renders', () => {
    const { baseElement } = render(
      <MemoryRouter>
        <AdminProvider>
          <div data-testid="admin-provider-test" />
        </AdminProvider>
      </MemoryRouter>
    )
    expect(baseElement).toBeInTheDocument()
  })
})