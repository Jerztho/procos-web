import { computed } from 'vue'
import { menusPermitidos } from '@/config/menu'
import { useSessionStore } from '@/stores/session'

/** Menú con solo lo que permiten el rol y el ingenio del usuario. */
export function useMenu() {
  const session = useSessionStore()
  return computed(() => menusPermitidos(session.user))
}
