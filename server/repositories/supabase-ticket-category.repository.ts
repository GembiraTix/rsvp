import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '~/types/database.types'
import type { ITicketCategoryRepository } from './interfaces'
import type {
  TicketCategory,
  CreateTicketCategoryInput,
  UpdateTicketCategoryInput,
} from '../domain/types'

export class SupabaseTicketCategoryRepository implements ITicketCategoryRepository {
  constructor(private readonly client: SupabaseClient<Database>) {}

  async findAll(): Promise<TicketCategory[]> {
    const { data, error } = await this.client
      .from('ticket_categories')
      .select('*')
      .order('id', { ascending: true })

    if (error) throw error
    return data ?? []
  }

  async findById(id: number): Promise<TicketCategory | null> {
    const { data, error } = await this.client
      .from('ticket_categories')
      .select('*')
      .eq('id', id)
      .maybeSingle()

    if (error) throw error
    return data
  }

  async findByEventId(eventId: number): Promise<TicketCategory[]> {
    const { data, error } = await this.client
      .from('ticket_categories')
      .select('*')
      .eq('event_id', eventId)

    if (error) throw error
    return data
  }

  async create(payload: CreateTicketCategoryInput): Promise<TicketCategory> {
    const { data, error } = await this.client
      .from('ticket_categories')
      .insert(payload)
      .select('*')
      .single()

    if (error) throw error
    return data
  }

  async update(
    id: number,
    payload: UpdateTicketCategoryInput,
  ): Promise<TicketCategory> {
    const { data, error } = await this.client
      .from('ticket_categories')
      .update(payload)
      .eq('id', id)
      .select('*')
      .single()

    if (error) throw error
    return data
  }

  async delete(id: number): Promise<void> {
    const { error } = await this.client
      .from('ticket_categories')
      .delete()
      .eq('id', id)

    if (error) throw error
  }

  async isInUse(id: number): Promise<boolean> {
    const { count, error } = await this.client
      .from('ticket_types')
      .select('id', { count: 'exact', head: true })
      .eq('category_id', id)

    if (error) throw error
    return (count ?? 0) > 0
  }
}
