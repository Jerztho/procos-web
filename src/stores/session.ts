import { computed, ref } from 'vue'
import { defineStore } from 'pinia'

/** Usuario que devuelve `GET /usuarios/me`. Ajusta los campos al DTO de la API. */
export interface AuthUser {
  name: string
  username: string
  roles?: string[]
  /** Rol en el ingenio default (`RolesTbl.IdRol`). */
  idRol?: number | null
  /** Ingenio default (`IngenioTbl.IdIngenio`). */
  idIngenio?: number | null
  [key: string]: unknown
}

/** Tokens de la sesión; es la respuesta de `POST /usuarios/refresh`. */
export interface SessionTokens {
  accessToken: string
  expiresAt: string
}

export type AuthStatus = 'idle' | 'authenticating' | 'authenticated' | 'unauthenticated'

/**
 * Sesión de PROCOS. El access token vive solo en memoria; el refresh va en una cookie httpOnly.
 * Fuera de componentes (axios, router) llama a `useSessionStore()` dentro de la función, nunca al cargar el módulo.
 */
export const useSessionStore = defineStore('session', () => {
  const accessToken = ref<string | null>(null)
  const expiresAt = ref<string | null>(null)
  const user = ref<AuthUser | null>(null)
  const status = ref<AuthStatus>('idle')

  const isAuthenticated = computed(() => status.value === 'authenticated')
  const isAuthenticating = computed(() => status.value === 'authenticating')

  function setTokens(tokens: SessionTokens): void {
    accessToken.value = tokens.accessToken
    expiresAt.value = tokens.expiresAt
  }

  function setUser(data: AuthUser): void {
    user.value = data
    status.value = 'authenticated'
  }

  function clearSession(): void {
    accessToken.value = null
    expiresAt.value = null
    user.value = null
    status.value = 'unauthenticated'
  }

  return {
    accessToken,
    expiresAt,
    user,
    status,
    isAuthenticated,
    isAuthenticating,
    setTokens,
    setUser,
    clearSession,
  }
})
