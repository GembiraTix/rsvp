<script setup lang="ts">
import { id } from '@nuxt/ui/locale'
</script>

<template>
  <UApp :locale="id">
    <header class="border-b border-outline">
      <div class="max-w-5xl mx-auto px-4 py-4">
        <NuxtLink
          to="/"
          class="flex items-center gap-2 font-bold text-on-surface text-base"
        >
          <img src="/logo/gembiratix.svg" width="40" height="40" alt="" />
          <span>GembiraTix</span>
        </NuxtLink>
      </div>
    </header>

    <UMain>
      <slot />
    </UMain>
  </UApp>
</template>
