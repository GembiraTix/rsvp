import type { ITicketCategoryRepository } from '#server/repositories/interfaces'
import type { TicketCategory } from '#server/domain/types'

const DEFAULT_CATEGORY_ID = 1

export interface CreateTicketCategoryData {
  name: string
  event_id: number
}

export interface UpdateTicketCategoryData {
  name?: string
  isActive?: boolean
}

function isUniqueViolation(err: unknown): boolean {
  if (!err || typeof err !== 'object') {
    return false
  }

  const { code, message } = err as { code?: string; message?: string }

  return (
    code === '23505' ||
    (typeof message === 'string' && message.includes('duplicate key'))
  )
}

export class TicketCategoryService {
  constructor(private readonly ticketCategoryRepo: ITicketCategoryRepository) {}

  async listCategories(): Promise<TicketCategory[]> {
    return this.ticketCategoryRepo.findAll()
  }

  async listByEventId(eventId: number): Promise<TicketCategory[]> {
    return this.ticketCategoryRepo.findByEventId(eventId)
  }

  async createCategory(
    input: CreateTicketCategoryData,
  ): Promise<TicketCategory> {
    const name = input.name.trim()

    if (!name) {
      throw new Error('Nama kategori wajib diisi.')
    }

    await this.assertNameAvailable(name)

    try {
      return await this.ticketCategoryRepo.create({
        name,
        event_id: input.event_id,
      })
    } catch (err: unknown) {
      if (isUniqueViolation(err)) {
        throw new Error('Kategori dengan nama tersebut sudah ada.', {
          cause: err,
        })
      }
      throw err
    }
  }

  async updateCategory(
    id: number,
    input: UpdateTicketCategoryData,
  ): Promise<TicketCategory> {
    const category = await this.ticketCategoryRepo.findById(id)
    if (!category) {
      throw new Error('Kategori tiket tidak ditemukan.')
    }

    const name = input.name?.trim() ?? category.name

    if (!name) {
      throw new Error('Nama kategori wajib diisi.')
    }

    if (name !== category.name) {
      await this.assertNameAvailable(name)
    }

    const isActive = input.isActive ?? category.is_active

    if (id === DEFAULT_CATEGORY_ID && !isActive) {
      throw new Error('Kategori default tidak dapat dinonaktifkan.')
    }

    try {
      return await this.ticketCategoryRepo.update(id, {
        name,
        is_active: isActive,
      })
    } catch (err: unknown) {
      if (isUniqueViolation(err)) {
        throw new Error('Kategori dengan nama tersebut sudah ada.', {
          cause: err,
        })
      }
      throw err
    }
  }

  async deleteCategory(id: number): Promise<void> {
    const category = await this.ticketCategoryRepo.findById(id)
    if (!category) {
      throw new Error('Kategori tiket tidak ditemukan.')
    }

    if (id === DEFAULT_CATEGORY_ID) {
      throw new Error('Kategori default tidak dapat dihapus.')
    }

    const inUse = await this.ticketCategoryRepo.isInUse(id)
    if (inUse) {
      throw new Error(
        'Kategori sedang digunakan oleh tipe tiket. Nonaktifkan saja bila ingin menyembunyikannya.',
      )
    }

    await this.ticketCategoryRepo.delete(id)
  }

  private async assertNameAvailable(name: string): Promise<void> {
    const existing = await this.ticketCategoryRepo.findAll()
    const taken = existing.some((category) => category.name === name)

    if (taken) {
      throw new Error('Kategori dengan nama tersebut sudah ada.')
    }
  }
}
