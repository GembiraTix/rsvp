<script lang="ts" setup>
import { computed } from 'vue'
import { id } from '@nuxt/ui/locale'
import type { NavigationMenuItem } from '@nuxt/ui/runtime/components/NavigationMenu.vue.js'
import { useBreadcrumb } from '@/composables/useBreadcrumb'

const user = useSupabaseUser()
const { items: breadcrumbItems } = useBreadcrumb()

const navItems = computed<NavigationMenuItem[]>(() => {
  const items: NavigationMenuItem[] = [
    {
      label: 'Dasbor',
      to: '/admin',
    },
  ]

  if (user.value?.app_metadata?.role === 'super_admin') {
    items.push(
      {
        label: 'Manajemen Pengguna',
        to: '/admin/users',
      },
      {
        label: 'Pengaturan pembayaran',
        to: '/admin/settings/payment',
      },
    )
  }

  return items
})
</script>

<template>
  <UApp :locale="id">
    <UDashboardGroup>
      <UDashboardSidebar>
        <template #header>
          <img src="/logo/gembiratix.svg" width="40" height="40" alt="" />
          <NuxtLink
            to="/"
            class="flex items-center gap-2 font-bold text-on-surface text-base hover:opacity-90 transition-opacity"
          >
            <span>GembiraTix</span>
          </NuxtLink>
        </template>

        <template #default>
          <UNavigationMenu orientation="vertical" :items="navItems" />
        </template>
      </UDashboardSidebar>

      <UDashboardPanel>
        <template #header>
          <UDashboardNavbar>
            <template #left>
              <UBreadcrumb v-if="breadcrumbItems.length" :items="breadcrumbItems" />
              <UNavigationMenu
                v-else
                :items="[{ label: 'Beranda', to: '/' }]"
              />
            </template>
          </UDashboardNavbar>
        </template>

        <template #body>
          <section class="max-w-6xl mx-auto w-full space-y-4">
            <slot />
          </section>
        </template>
      </UDashboardPanel>
    </UDashboardGroup>
  </UApp>
</template>
