import type {
  CreateTicketCategoryInput,
  TicketCategory,
} from '~~/server/domain/types'

export function useTicketCategories() {
  function fetchAll() {
    return useFetch<{ success: boolean; data: TicketCategory[] }>(
      '/api/ticket-categories',
    )
  }

  function fetchByEventId(eventId: number) {
    return useFetch<{ success: boolean; data: TicketCategory[] }>(
      `/api/ticket-categories?event_id=${eventId}`,
    )
  }

  async function create(payload: CreateTicketCategoryInput) {
    return await $fetch(`/api/ticket-categories/`, {
      method: 'POST',
      body: payload,
    })
  }
  function drop(id: number) {}

  return { fetchAll, fetchByEventId, create, drop }
}
