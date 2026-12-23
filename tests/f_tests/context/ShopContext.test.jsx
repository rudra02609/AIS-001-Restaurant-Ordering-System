import { render, renderHook } from '@testing-library/react'
import { ShopProvider, useShop } from '../../../frontend/src/context/ShopContext.jsx'

describe('ShopContext', () => {
  it('provides initial state', () => {
    const { result } = renderHook(() => useShop(), { wrapper: ShopProvider })
    expect(result.current.items).toEqual([])
    expect(result.current.totals.total).toBe(0)
  })

  it('ShopProvider component renders', () => {
    const { baseElement } = render(
      <ShopProvider>
        <span data-testid="shop-provider-test" />
      </ShopProvider>,
    )
    expect(baseElement).toBeInTheDocument()
  })
})
