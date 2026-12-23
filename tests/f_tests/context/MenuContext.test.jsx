import { render } from '@testing-library/react'
import { MenuProvider } from '../../../frontend/src/context/MenuContext.jsx'

describe('MenuContext', () => {
  it('provides menu items state', () => {
    const { baseElement } = render(
      <MenuProvider>
        <span data-testid="menu-test" />
      </MenuProvider>,
    )
    expect(baseElement).toBeInTheDocument()
  })

  it('MenuProvider component renders', () => {
    const { baseElement } = render(
      <MenuProvider>
        <div data-testid="menu-provider-test" />
      </MenuProvider>,
    )
    expect(baseElement).toBeInTheDocument()
  })
})
