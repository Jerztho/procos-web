import { computed } from 'vue'
import { MENU, tieneAcceso } from '@/config/menu'
import { useSessionStore } from '@/stores/session'

/** Menú con solo lo que permiten el rol y el ingenio del usuario. */
export function useMenu() {
  const session = useSessionStore()
  return computed(() => MENU.filter((menu) => tieneAcceso(menu, session.user)))
}
