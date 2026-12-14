import { computed, ref } from 'vue'

/** Usuario que devuelve `GET /usuarios/me`. Ajusta los campos al DTO de la API. */
export interface AuthUser {
  name: string
  username: string
  roles?: string[]
  [key: string]: unknown
}

/** Respuesta de `POST /usuarios/loginSSO` y `POST /usuarios/refresh`. */
export interface SessionTokens {
  accessToken: string
  expiresAt: string
}

export type AuthStatus = 'idle' | 'authenticating' | 'authenticated' | 'unauthenticated'

/*
 * Estado de sesión a nivel de módulo (singleton), sin dependencias de axios ni de MSAL.
 * Lo comparten el cliente HTTP (para poner el Bearer) y `useAuth` (para la UI y el router).
 * El access token vive solo en memoria; el refresh token está en una cookie httpOnly que JS no ve.
 */
export const accessToken = ref<string | null>(null)
export const expiresAt = ref<string | null>(null)
export const user = ref<AuthUser | null>(null)
export const status = ref<AuthStatus>('idle')

export const isAuthenticated = computed(() => status.value === 'authenticated')

export function setTokens(tokens: SessionTokens): void {
  accessToken.value = tokens.accessToken
  expiresAt.value = tokens.expiresAt
}

export function clearSession(): void {
  accessToken.value = null
  expiresAt.value = null
  user.value = null
  status.value = 'unauthenticated'
}
