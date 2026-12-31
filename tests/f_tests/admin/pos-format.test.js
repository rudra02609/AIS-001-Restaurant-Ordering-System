import { describe, expect, it } from 'vitest'
import {
  ORDER_STATUS_LABELS,
  ORDER_TYPE_LABELS,
  TABLE_STATUS_LABELS,
  formatOccupantTime,
  orderChannelLabel,
  tableLabel,
} from '../../../frontend/src/admin/pos/format.js'

describe('POS formatting helpers', () => {
  it('covers dine-in order statuses and table statuses', () => {
    expect(ORDER_STATUS_LABELS.READY).toBe('Ready to serve')
    expect(ORDER_TYPE_LABELS.DINE_IN).toBe('Dine-in')
    expect(TABLE_STATUS_LABELS.BILL_PENDING).toBe('Bill pending')
  })

  it('formats a table number without duplicating the T prefix', () => {
    expect(tableLabel('T4')).toBe('T4')
    expect(tableLabel('t4')).toBe('t4')
    expect(tableLabel(4)).toBe('T4')
    expect(tableLabel(' 9 ')).toBe('T9')
    expect(tableLabel('')).toBe('-')
    expect(tableLabel(null)).toBe('-')
  })

  it('labels dine-in channels with the table number', () => {
    expect(orderChannelLabel({ orderType: 'DINE_IN', table: { number: 'T3' } })).toBe('Dine-in / T3')
    expect(orderChannelLabel({ orderType: 'DINE_IN', table: { number: '8' } })).toBe('Dine-in / T8')
    expect(orderChannelLabel({ orderType: 'DINE_IN', table: null })).toBe('Dine-in')
    expect(orderChannelLabel({ orderType: 'PICKUP' })).toBe('Pickup')
  })

  it('formats minutes as compact occupancy labels', () => {
    expect(formatOccupantTime(null, 12)).toBe('12 min')
    const startedAt = new Date(Date.now() - 65 * 60000).toISOString()
    expect(formatOccupantTime(startedAt)).toBe('1h 5m')
  })
})
