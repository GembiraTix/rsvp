import { z } from 'zod'
import { useTicketCategoryService } from '#server/utils/ticket-category-service'

const createTicketCategorySchema = z.object({
  name: z.string().min(1, 'Nama kategori wajib diisi.'),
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

  const body = await readValidatedBody(event, (b) =>
    createTicketCategorySchema.parse(b),
  )

  const service = await useTicketCategoryService(event)

  try {
    const data = await service.createCategory({ name: body.name })
    return { success: true, data }
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Gagal membuat kategori tiket.'

    throw createError({
      statusCode: message.includes('tidak ditemukan') ? 404 : 400,
      statusMessage: message,
    })
  }
})
