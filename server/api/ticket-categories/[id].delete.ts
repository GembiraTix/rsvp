import { z } from 'zod'
import { useTicketCategoryService } from '#server/utils/ticket-category-service'

const paramsSchema = z.object({
  id: z.coerce.number().int().positive(),
})

export default defineEventHandler(async (event) => {
  const { auth } = event.context
  if (!auth.user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Pengguna tidak terautentikasi.',
    })
  }

  if (!['admin', 'super_admin'].includes(auth.role ?? '')) {
    throw createError({
      statusCode: 403,
      statusMessage:
        'Akses ditolak: Hanya admin yang dapat mengelola kategori tiket.',
    })
  }

  const { id } = await getValidatedRouterParams(event, paramsSchema.parse)

  const service = await useTicketCategoryService(event)

  try {
    await service.deleteCategory(id)
    return { success: true, data: { id } }
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Gagal menghapus kategori tiket.'

    throw createError({
      statusCode: message.includes('tidak ditemukan') ? 404 : 400,
      statusMessage: message,
    })
  }
})
