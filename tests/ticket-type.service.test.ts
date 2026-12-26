import { describe, expect, it, vi } from 'vitest'
import { TicketTypeService } from '../server/services/ticket-type.service'
import type { Event, TicketType } from '../server/domain/types'

function makeEvent(): Event {
  return {
    id: 10,
    slug: 'fest-2026',
    title: 'Fest 2026',
    description: null,
    description_html: null,
    location: 'Jakarta',
    starts_at: '2026-12-26T10:00:00Z',
    ends_at: null,
    image_url: null,
    capacity: null,
    is_draft: false,
    created_by: 'user-1',
    deleted_at: null,
    custom_question_label: null,
    custom_question_required: false,
    created_at: '2026-11-01T00:00:00Z',
    updated_at: '2026-11-01T00:00:00Z',
  }
}

function makeTicketType(overrides: Partial<TicketType> = {}): TicketType {
  return {
    id: 1,
    event_id: 10,
    name: 'Reguler',
    description: null,
    category_id: null,
    price: 50000,
    capacity: 100,
    min_qty: 1,
    max_qty: 10,
    multiple_of: 1,
    is_active: true,
    sort_order: 0,
    created_at: '2026-11-01T00:00:00Z',
    updated_at: '2026-11-01T00:00:00Z',
    ...overrides,
  }
}

function buildService(existingTickets: TicketType[] = []) {
  const ticketTypeRepo = {
    findByEventId: vi.fn().mockResolvedValue(existingTickets),
    findById: vi.fn(
      async (id: number) =>
        existingTickets.find((ticket) => ticket.id === id) ?? null,
    ),
    create: vi.fn(async (payload) =>
      makeTicketType({ id: 99, ...payload }),
    ),
    update: vi.fn(async (id: number, payload) =>
      makeTicketType({ id, ...payload }),
    ),
  }
  const eventRepo = {
    findById: vi.fn().mockResolvedValue(makeEvent()),
  }
  const logger = {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn(),
  }

  const service = new TicketTypeService(
    ticketTypeRepo as never,
    eventRepo as never,
    logger,
  )
  return { service, ticketTypeRepo }
}

describe('TicketTypeService categoryId handling', () => {
  it('creates a ticket type with null category_id when categoryId is omitted', async () => {
    const { service, ticketTypeRepo } = buildService()

    await service.createTicketType(
      10,
      { id: 'user-1', role: 'admin' },
      { name: 'Early Bird', price: 50000 },
    )

    expect(ticketTypeRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({ category_id: null }),
    )
  })

  it('creates a ticket type with the given categoryId when provided', async () => {
    const { service, ticketTypeRepo } = buildService()

    await service.createTicketType(
      10,
      { id: 'user-1', role: 'admin' },
      { name: 'VIP', price: 100000, categoryId: 5 },
    )

    expect(ticketTypeRepo.create).toHaveBeenCalledWith(
      expect.objectContaining({ category_id: 5 }),
    )
  })

  it('clears category_id when updating with categoryId: null', async () => {
    const { service, ticketTypeRepo } = buildService([
      makeTicketType({ id: 7, category_id: 5 }),
    ])

    await service.updateTicketType(
      10,
      7,
      { id: 'user-1', role: 'admin' },
      { categoryId: null },
    )

    expect(ticketTypeRepo.update).toHaveBeenCalledWith(
      7,
      expect.objectContaining({ category_id: null }),
    )
  })

  it('preserves existing category_id when updating without categoryId', async () => {
    const { service, ticketTypeRepo } = buildService([
      makeTicketType({ id: 7, category_id: 5 }),
    ])

    await service.updateTicketType(
      10,
      7,
      { id: 'user-1', role: 'admin' },
      { price: 75000 },
    )

    expect(ticketTypeRepo.update).toHaveBeenCalledWith(
      7,
      expect.objectContaining({ category_id: 5 }),
    )
  })
})
