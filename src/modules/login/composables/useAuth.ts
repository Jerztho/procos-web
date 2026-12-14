import { computed, readonly, ref } from 'vue'

export interface AuthUser {
  name: string
  username: string
}

// Estado a nivel de módulo: compartido por toda la app (singleton).
const user = ref<AuthUser | null>(null)
const isAuthenticating = ref(false)

/**
 * Placeholder de autenticación.
 * Cuando se integre MSAL (Microsoft Entra ID), solo cambia el cuerpo de `login`/`logout`;
 * los componentes que usan este composable no deberían cambiar.
 */
export function useAuth() {
  const isAuthenticated = computed(() => user.value !== null)
  // const isAuthenticated = computed(() => false)

  async function login(): Promise<AuthUser> {
    if (isAuthenticating.value && user.value) return user.value
    isAuthenticating.value = true
    try {
      // TODO MSAL: await msalInstance.loginRedirect(loginRequest)  (o loginPopup)
      await new Promise((resolve) => setTimeout(resolve, 1200))
      user.value = { name: 'Usuario demo', username: 'demo@empresa.com' }
      return user.value
    } finally {
      isAuthenticating.value = false
    }
  }

  async function logout(): Promise<void> {
    // TODO MSAL: await msalInstance.logoutRedirect()
    user.value = null
  }

  return {
    user: readonly(user),
    isAuthenticated,
    isAuthenticating: readonly(isAuthenticating),
    login,
    logout,
  }
}
