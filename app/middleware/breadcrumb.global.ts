import { useBreadcrumb } from '@/composables/useBreadcrumb'

export default defineNuxtRouteMiddleware(() => {
  const { clearBreadcrumb } = useBreadcrumb()
  clearBreadcrumb()
})
