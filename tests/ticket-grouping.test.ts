import { describe, expect, it } from 'vitest'
import { groupTicketTypesByCategory } from '../shared/utils/ticket-grouping'

type Input = { id: number; sort_order: number; category_name: string | null }

function tt(id: number, sort_order: number, category_name: string | null): Input {
  return { id, sort_order, category_name }
}

describe('groupTicketTypesByCategory', () => {
  it('groups by category and orders groups by first appearance', () => {
    const groups = groupTicketTypesByCategory([
      tt(1, 1, 'Presale'),
      tt(2, 2, 'Reguler'),
      tt(3, 3, 'Presale'),
    ])

    expect(groups.map((g) => g.category)).toEqual(['Presale', 'Reguler'])
    expect(groups[0].ticketTypes.map((t) => t.id)).toEqual([1, 3])
    expect(groups[1].ticketTypes.map((t) => t.id)).toEqual([2])
  })

  it('collects uncategorized ticket types into their own group', () => {
    const groups = groupTicketTypesByCategory([
      tt(1, 1, null),
      tt(2, 2, 'Reguler'),
      tt(3, 3, null),
    ])

    expect(groups.map((g) => g.category)).toEqual([null, 'Reguler'])
    expect(groups[0].ticketTypes.map((t) => t.id)).toEqual([1, 3])
  })

  it('returns a single group when only one category exists', () => {
    const groups = groupTicketTypesByCategory([
      tt(1, 1, 'Reguler'),
      tt(2, 2, 'Reguler'),
    ])

    expect(groups).toHaveLength(1)
    expect(groups[0].category).toBe('Reguler')
    expect(groups[0].ticketTypes).toHaveLength(2)
  })

  it('returns an empty list for empty input', () => {
    expect(groupTicketTypesByCategory([])).toEqual([])
  })
})
