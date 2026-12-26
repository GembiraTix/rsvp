import type { BreadcrumbItem } from '@nuxt/ui'

export function useBreadcrumb() {
  const items = useState<BreadcrumbItem[]>('breadcrumb', () => [])

  function setBreadcrumbItems(next: BreadcrumbItem[]) {
    items.value = next
  }

  function clearBreadcrumb() {
    items.value = []
  }

  return { items, setBreadcrumbItems, clearBreadcrumb }
}
