import { useTicketCategoryService } from '#server/utils/ticket-category-service'

export default defineEventHandler(async (event) => {
  const { auth } = event.context
  if (!auth.user) {
    throw createError({
      statusCode: 401,
      statusMessage: 'Pengguna tidak terautentikasi.',
    })
  }

  const service = await useTicketCategoryService(event)

  try {
    const data = await service.listCategories()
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
