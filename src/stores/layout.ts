import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

const STORAGE_KEY = 'procos.menuColapsado'

/** Estado del menú lateral: colapsado en escritorio (se recuerda) y abierto/cerrado en móvil. */
export const useLayoutStore = defineStore('layout', () => {
  const desktopQuery = window.matchMedia('(min-width: 1024px)')

  const isDesktop = ref(desktopQuery.matches)
  const collapsed = ref(localStorage.getItem(STORAGE_KEY) === '1')
  const mobileOpen = ref(false)

  /** Solo iconos: en móvil el menú siempre se muestra completo. */
  const compact = computed(() => isDesktop.value && collapsed.value)
  const menuVisible = computed(() => (isDesktop.value ? !collapsed.value : mobileOpen.value))

  desktopQuery.addEventListener('change', (event) => {
    isDesktop.value = event.matches
    mobileOpen.value = false
  })

  function toggleMenu(): void {
    if (!isDesktop.value) {
      mobileOpen.value = !mobileOpen.value
      return
    }
    collapsed.value = !collapsed.value
    localStorage.setItem(STORAGE_KEY, collapsed.value ? '1' : '0')
  }

  function closeMobileMenu(): void {
    mobileOpen.value = false
  }

  return { isDesktop, collapsed, mobileOpen, compact, menuVisible, toggleMenu, closeMobileMenu }
})
