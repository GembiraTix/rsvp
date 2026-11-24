import { describe, expect, it, vi } from 'vitest'
import { TicketCategoryService } from '../server/services/ticket-category.service'
import type { TicketCategory } from '../server/domain/types'

function makeCategory(overrides: Partial<TicketCategory> = {}): TicketCategory {
  return {
    id: 1,
    name: 'Reguler',
    is_active: true,
    created_at: new Date().toISOString(),
    ...overrides,
  }
}

function buildService(existing: TicketCategory[] = []) {
  const repo = {
    findAll: vi.fn().mockResolvedValue(existing),
    findById: vi.fn(async (id: number) =>
      existing.find((category) => category.id === id) ?? null,
    ),
    create: vi.fn(async (payload: { name: string }) =>
      makeCategory({ id: existing.length + 1, name: payload.name }),
    ),
    update: vi.fn(async (
      id: number,
      payload: { name?: string; is_active?: boolean },
    ) => {
      const target = existing.find((category) => category.id === id)
      if (!target) throw new Error('row not found')
      return { ...target, ...payload }
    }),
    delete: vi.fn().mockResolvedValue(undefined),
    isInUse: vi.fn().mockResolvedValue(false),
  }
  const service = new TicketCategoryService(repo as never)
  return { service, repo }
}

describe('TicketCategoryService', () => {
  it('trims the name and creates a category', async () => {
    const { service, repo } = buildService([makeCategory()])

    const created = await service.createCategory({ name: '  VIP  ' })

    expect(created.name).toBe('VIP')
    expect(repo.create).toHaveBeenCalledWith({ name: 'VIP' })
  })

  it('rejects a blank name', async () => {
    const { service } = buildService([makeCategory()])

    await expect(service.createCategory({ name: '   ' })).rejects.toThrow(
      'Nama kategori wajib diisi.',
    )
  })

  it('rejects a duplicate name', async () => {
    const { service } = buildService([makeCategory(), makeCategory({ id: 2, name: 'Presale' })])

    await expect(service.createCategory({ name: 'Presale' })).rejects.toThrow(
      'Kategori dengan nama tersebut sudah ada.',
    )
  })

  it('merges partial updates onto the existing row', async () => {
    const { service, repo } = buildService([
      makeCategory(),
      makeCategory({ id: 2, name: 'Presale', is_active: false }),
    ])

    const updated = await service.updateCategory(2, { name: ' Presale Istimewa ' })

    expect(updated).toMatchObject({ id: 2, name: 'Presale Istimewa', is_active: false })
    expect(repo.update).toHaveBeenCalledWith(2, {
      name: 'Presale Istimewa',
      is_active: false,
    })
  })

  it('rejects a rename to an existing name', async () => {
    const { service, repo } = buildService([makeCategory(), makeCategory({ id: 2, name: 'Presale' })])

    await expect(
      service.updateCategory(2, { name: 'Reguler' }),
    ).rejects.toThrow('Kategori dengan nama tersebut sudah ada.')
    expect(repo.update).not.toHaveBeenCalled()
  })

  it('rejects deactivating the default category', async () => {
    const { service, repo } = buildService([makeCategory()])

    await expect(
      service.updateCategory(1, { isActive: false }),
    ).rejects.toThrow('Kategori default tidak dapat dinonaktifkan.')
    expect(repo.update).not.toHaveBeenCalled()
  })

  it('rejects updates to an unknown category', async () => {
    const { service } = buildService([makeCategory()])

    await expect(
      service.updateCategory(99, { name: 'VIP' }),
    ).rejects.toThrow('Kategori tiket tidak ditemukan.')
  })

  it('deletes an unused category', async () => {
    const { service, repo } = buildService([
      makeCategory(),
      makeCategory({ id: 2, name: 'Presale' }),
    ])

    await service.deleteCategory(2)

    expect(repo.delete).toHaveBeenCalledWith(2)
  })

  it('rejects deleting a category referenced by ticket types', async () => {
    const { service, repo } = buildService([
      makeCategory(),
      makeCategory({ id: 2, name: 'Presale' }),
    ])
    repo.isInUse.mockResolvedValue(true)

    await expect(service.deleteCategory(2)).rejects.toThrow(
      'Kategori sedang digunakan oleh tipe tiket.',
    )
    expect(repo.delete).not.toHaveBeenCalled()
  })

  it('rejects deleting the default category', async () => {
    const { service, repo } = buildService([makeCategory()])
    repo.isInUse.mockResolvedValue(false)

    await expect(service.deleteCategory(1)).rejects.toThrow(
      'Kategori default tidak dapat dihapus.',
    )
    expect(repo.delete).not.toHaveBeenCalled()
  })
})
