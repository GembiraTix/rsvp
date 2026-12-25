export type CategorizableTicket = {
  category_name: string | null
}

export interface TicketTypeGroup<T extends CategorizableTicket> {
  /** null for uncategorized ticket types */
  category: string | null
  ticketTypes: T[]
}

/**
 * Groups ticket types by category name, preserving input order. The input is
 * expected to be sorted by sort_order, so each group lands on the position of
 * its earliest member. Uncategorized ticket types (category_name null) form
 * their own group.
 */
export function groupTicketTypesByCategory<T extends CategorizableTicket>(
  ticketTypes: T[],
): TicketTypeGroup<T>[] {
  const groups: TicketTypeGroup<T>[] = []
  const byName = new Map<string, TicketTypeGroup<T>>()
  let uncategorized: TicketTypeGroup<T> | null = null

  for (const tt of ticketTypes) {
    if (tt.category_name == null) {
      if (!uncategorized) {
        uncategorized = { category: null, ticketTypes: [] }
        groups.push(uncategorized)
      }
      uncategorized.ticketTypes.push(tt)
      continue
    }

    let group = byName.get(tt.category_name)
    if (!group) {
      group = { category: tt.category_name, ticketTypes: [] }
      byName.set(tt.category_name, group)
      groups.push(group)
    }
    group.ticketTypes.push(tt)
  }

  return groups
}
