import { useTicketCategoryService } from '#server/utils/ticket-category-service'
import { z } from 'zod'
import type { TicketCategory } from '~~/server/domain/types'

const qSchema = z.object({
  event_id: z.coerce.number().nonnegative('event id not valid').optional(),
})

export default defineEventHandler(async (event) => {
  const { auth } = event.context
  if (!auth.user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Pengguna tidak terautentikasi.',
    })
  }

  const q = await getValidatedQuery(event, qSchema.parse)
  const service = await useTicketCategoryService(event)

  try {
    let data: TicketCategory[] = []

    if (q?.event_id) {
      data = await service.listByEventId(q.event_id)
    } else {
      data = await service.listCategories()
    }
    return { success: true, data }
  } catch (err: unknown) {
    const message =
      err instanceof Error ? err.message : 'Gagal memuat kategori tiket.'

    throw createError({
      statusCode: 500,
      statusMessage: message,
    })
  }
})
