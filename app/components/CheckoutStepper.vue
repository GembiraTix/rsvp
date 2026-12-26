<script setup lang="ts">
import type { StepperItem } from '@nuxt/ui'
import type { Event } from '~~/server/domain/types'

const { event, step } = defineProps<{
  event: Event
  step: 'tickets' | 'register' | 'checkout'
}>()

const items: StepperItem[] = [
  { label: 'Pilih Tiket', value: 'tickets' },
  { label: 'Data Peserta', value: 'register' },
  { label: 'Pembayaran', value: 'checkout' },
]
</script>

<template>
  <div class="space-y-4">
    <p class="text-sm text-on-surface-variant truncate">{{ event.title }}</p>

    <UStepper disabled :model-value="step" :items="items" size="sm" />
  </div>
</template>
