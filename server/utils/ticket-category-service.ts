import type { H3Event } from 'h3'
import { serverSupabaseClient } from '#supabase/server'
import { SupabaseTicketCategoryRepository } from '#server/repositories/supabase-ticket-category.repository'
import { TicketCategoryService } from '#server/services/ticket-category.service'

export async function useTicketCategoryService(
  event: H3Event,
): Promise<TicketCategoryService> {
  const client = await serverSupabaseClient(event)
  const ticketCategoryRepo = new SupabaseTicketCategoryRepository(client)
  return new TicketCategoryService(ticketCategoryRepo)
}
