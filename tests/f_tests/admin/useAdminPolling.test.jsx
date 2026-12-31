import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useAdminPolling } from '../../../frontend/src/admin/pos/useAdminPolling.js'

function PollingProbe({ loader, options }) {
  const state = useAdminPolling(loader, options)
  return (
    <div>
      <span data-testid="data">{state.data === null ? 'none' : JSON.stringify(state.data)}</span>
      <span data-testid="error">{state.error || 'clear'}</span>
      <span data-testid="loading">{state.isLoading ? 'loading' : 'idle'}</span>
      <button type="button" onClick={() => state.refresh()}>
        Refresh
      </button>
      <button type="button" onClick={() => state.reload()}>
        Reload
      </button>
    </div>
  )
}

async function flush() {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0)
  })
}

async function advance(ms) {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms)
  })
}

describe('useAdminPolling', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('loads immediately, polls, and keeps the last valid data on errors', async () => {
    const loader = vi
      .fn()
      .mockResolvedValueOnce({ count: 1 })
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValueOnce({ count: 2 })

    render(<PollingProbe loader={loader} options={{ interval: 3000 }} />)
    expect(screen.getByTestId('loading')).toHaveTextContent('loading')

    await flush()
    expect(screen.getByTestId('data')).toHaveTextContent('{"count":1}')
    expect(screen.getByTestId('error')).toHaveTextContent('clear')

    await advance(3000)
    expect(screen.getByTestId('data')).toHaveTextContent('{"count":1}')
    expect(screen.getByTestId('error')).toHaveTextContent('offline')

    await advance(3000)
    expect(screen.getByTestId('data')).toHaveTextContent('{"count":2}')
    expect(screen.getByTestId('error')).toHaveTextContent('clear')
  })

  it('queues a refresh requested while a poll is still in flight', async () => {
    let resolveFirst
    const first = new Promise((resolve) => {
      resolveFirst = resolve
    })
    const loader = vi
      .fn()
      .mockReturnValueOnce(first)
      .mockResolvedValueOnce({ count: 2 })

    render(<PollingProbe loader={loader} options={{ interval: 3000 }} />)
    await flush()
    expect(loader).toHaveBeenCalledTimes(1)

    await act(async () => {
      screen.getByRole('button', { name: 'Refresh' }).click()
    })
    expect(loader).toHaveBeenCalledTimes(1)

    await act(async () => {
      resolveFirst({ count: 1 })
      await first
    })
    await flush()

    expect(loader).toHaveBeenCalledTimes(2)
    expect(screen.getByTestId('data')).toHaveTextContent('{"count":2}')
  })

  it('stops polling after unmount and does not start when disabled', async () => {
    const loader = vi.fn().mockResolvedValue({ count: 1 })
    const view = render(<PollingProbe loader={loader} options={{ interval: 3000, enabled: false }} />)
    await flush()
    expect(loader).not.toHaveBeenCalled()
    view.unmount()

    const activeView = render(<PollingProbe loader={loader} options={{ interval: 3000 }} />)
    await flush()
    expect(loader).toHaveBeenCalledTimes(1)
    activeView.unmount()

    await advance(9000)
    expect(loader).toHaveBeenCalledTimes(1)
  })
})
