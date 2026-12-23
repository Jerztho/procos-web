import { computed } from 'vue'
import { MENU, tieneAcceso } from '@/config/menu'
import { useSessionStore } from '@/stores/session'

/** Menú con solo lo que permite el rol del usuario. */
export function useMenu() {
  const session = useSessionStore()
  return computed(() => MENU.filter((menu) => tieneAcceso(menu.roles, session.user?.idRol)))
}
