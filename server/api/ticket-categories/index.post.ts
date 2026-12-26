import { z } from 'zod'
import { useTicketCategoryService } from '#server/utils/ticket-category-service'

const createTicketCategorySchema = z.object({
  name: z.string().min(1, 'Nama kategori wajib diisi.'),
  event_id: z.coerce.number().nonnegative('id tidak valid'),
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

  const eventService = await useEventService(event)
  const eventExists = (await eventService.getEventById(body.event_id)) !== null

  if (!eventExists) {
    throw createError({
      statusCode: 400,
      statusMessage: 'event id tidak valid',
    })
  }

  const service = await useTicketCategoryService(event)

  try {
    const data = await service.createCategory({
      name: body.name,
      event_id: body.event_id,
    })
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
