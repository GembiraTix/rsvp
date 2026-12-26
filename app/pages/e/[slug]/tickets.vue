<script setup lang="ts">
import { useEvents } from '@/composables/useEvents'
import { useTicketTypes } from '@/composables/useTicketTypes'
import { useTicketCart } from '@/composables/useTicketCart'
import { groupTicketTypesByCategory } from '~~/shared/utils/ticket-grouping'
import type { PublicTicketType } from '~~/server/domain/types'
import type { TicketTypeGroup } from '~~/shared/utils/ticket-grouping'
import type { CartLine } from '@/composables/useTicketCart'

definePageMeta({
  layout: 'flow',
})

const route = useRoute()
const router = useRouter()
const eventSlug = computed(() => route.params.slug as string)

const { fetchBySlug } = useEvents()
const { data: eventRes, error } = await fetchBySlug(eventSlug)

if (error.value || !eventRes.value?.data) {
  throw createError({
    statusCode: 404,
    statusMessage: 'Acara tidak ditemukan',
  })
}

const event = computed(() => eventRes.value!.data)

const { fetchPublicByEvent } = useTicketTypes()
const { data: ticketTypesRes } = await fetchPublicByEvent(eventSlug)

const ticketTypes = computed(() => ticketTypesRes.value?.data ?? [])
const { cart, totalQty, subtotal, selectedLines, encode, select, remove } =
  useTicketCart(ticketTypes)

const groups = computed(() => groupTicketTypesByCategory(ticketTypes.value))
const showHeaders = computed(() => groups.value.length > 1)

function cartLinesFor(group: TicketTypeGroup<PublicTicketType>): CartLine[] {
  const ids = new Set(group.ticketTypes.map((t) => t.id))
  return cart.value.filter((line) => ids.has(line.ticketType.id))
}

useSeoMeta({
  title: () => `${event.value?.title || 'Acara'} - Tiket`,
  description: () => event.value?.description || '',
  ogTitle: () => event.value?.title || undefined,
  ogDescription: () => event.value?.description || undefined,
  ogImage: () => event.value?.image_url || undefined,
  ogImageAlt: () => event.value?.title || undefined,
  twitterCard: 'summary_large_image',
})

const paymentsEnabled = useRuntimeConfig().public.paymentsEnabled
const showWipNotice = ref(false)

function goToRegister() {
  if (!paymentsEnabled) {
    showWipNotice.value = true
    return
  }

  const cartParam = encode(selectedLines.value)
  router.push(`/e/${eventSlug.value}/register?cart=${cartParam}`)
}
</script>

<template>
  <div class="py-8 max-w-5xl mx-auto px-4 space-y-8">
    <CheckoutStepper :event="event" step="tickets" />
    <PageHeader
      :back-to="`/e/${event.slug}`"
      back-label="Kembali ke acara"
      title="Pilih Tiket"
      :description="
        [
          event.title,
          event.starts_at ? formatDate(event.starts_at) : null,
          event.location,
        ]
          .filter(Boolean)
          .join(' · ')
      "
    />

    <UCard v-if="ticketTypes.length === 0">
      <p class="text-on-surface-variant">
        Belum ada tiket tersedia untuk acara ini.
      </p>

      <UButton
        :to="`/e/${event.slug}`"
        variant="outline"
        color="neutral"
        class="mt-4"
      >
        Kembali ke acara
      </UButton>
    </UCard>

    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <section class="lg:col-span-7 space-y-6">
        <template v-for="group of groups" :key="group.category ?? 'tanpa-kategori'">
          <div class="space-y-4">
            <h2
              v-if="showHeaders && group.category"
              class="text-lg font-semibold text-on-surface"
            >
              {{ group.category }}
            </h2>

            <template
              v-for="cartLine of cartLinesFor(group)"
              :key="cartLine.ticketType.id"
            >
              <TicketSelect
                v-model="cartLine.qty"
                :line="cartLine"
                @select="select(cartLine.ticketType.id)"
                @remove="remove(cartLine.ticketType.id)"
              />
            </template>
          </div>
        </template>
      </section>

      <section class="lg:col-span-5">
        <UCard
          class="sticky top-20 shadow-xl border-outline"
          :ui="{ body: 'p-6 space-y-4' }"
        >
          <h2 class="text-xl font-bold text-on-surface">Ringkasan</h2>

          <p
            v-if="selectedLines.length === 0"
            class="text-sm text-on-surface-variant"
          >
            Belum ada tiket yang dipilih.
          </p>

          <ul v-else class="space-y-3">
            <TicketOrderLine
              v-for="line in selectedLines"
              :key="line.ticketType.id"
              :line="line"
            />
          </ul>

          <div
            class="flex items-center justify-between pt-4 border-t border-outline"
          >
            <span class="text-on-surface-variant">
              Subtotal ({{ totalQty }} tiket)
            </span>
            <span class="text-xl font-bold text-on-surface">
              {{ formatRupiah(subtotal) }}
            </span>
          </div>

          <UButton
            color="primary"
            size="lg"
            block
            :disabled="subtotal === 0"
            @click="goToRegister"
          >
            Lanjut ke Data Peserta
          </UButton>
        </UCard>
      </section>
    </div>

    <UModal
      v-model:open="showWipNotice"
      title="Pemesanan Belum Dibuka"
      description="Pembelian tiket masih dalam tahap pengembangan. Pemesanan tiket dapat dilakukan nanti."
    >
      <template #footer>
        <UButton size="lg" block @click="showWipNotice = false">
          Mengerti
        </UButton>
      </template>
    </UModal>
  </div>
</template>
