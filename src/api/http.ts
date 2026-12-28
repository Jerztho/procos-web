import axios, { AxiosError } from 'axios'
import { useSessionStore, type SessionTokens } from '@/stores/session'
import { showToast } from '@/utils/notify'

/** Cliente HTTP de la API PROCOS. `withCredentials` es obligatorio para que viaje la cookie del refresh. */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  withCredentials: true,
})

// ---------- Sesión expirada ----------
type SessionExpiredHandler = () => void
let onSessionExpired: SessionExpiredHandler | null = null

/** El router registra aquí qué hacer cuando la sesión muere (normalmente ir a /login). */
export function setSessionExpiredHandler(handler: SessionExpiredHandler): void {
  onSessionExpired = handler
}

function expireSession(): void {
  const session = useSessionStore()
  const wasAuthenticated = session.isAuthenticated
  session.clearSession()
  // Solo redirige si había sesión: durante el arranque un 401 del refresh es normal.
  if (wasAuthenticated) onSessionExpired?.()
}

// ---------- Refresh deduplicado ----------
let refreshPromise: Promise<string> | null = null

/**
 * Pide un access token nuevo con la cookie httpOnly. Las llamadas simultáneas comparten
 * la misma petición, así no se invalidan entre sí si la API rota el refresh token.
 */
export function refreshSession(): Promise<string> {
  refreshPromise ??= api
    .post<SessionTokens>('/usuarios/refresh', null, { _isRefreshCall: true })
    .then(({ data }) => {
      useSessionStore().setTokens(data)
      return data.accessToken
    })
    .finally(() => {
      refreshPromise = null
    })
  return refreshPromise
}

/** Token vigente para quien no usa axios (el visor de reportes); lo renueva si está por vencer. */
export async function getAccessToken(): Promise<string> {
  const { accessToken, expiresAt } = useSessionStore()
  const vigente = expiresAt !== null && Date.parse(expiresAt) - Date.now() > 30_000
  if (accessToken && vigente) return accessToken

  try {
    return await refreshSession()
  } catch (error) {
    expireSession()
    throw error
  }
}

// ---------- Interceptores ----------
api.interceptors.request.use((config) => {
  const token = useSessionStore().accessToken
  if (token && !config._isRefreshCall && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config
    const status = error.response?.status

    if (status === 401 && original?._isRefreshCall) {
      expireSession()
      return Promise.reject(error)
    }

    if (status === 401 && original && !original._retry) {
      original._retry = true
      try {
        const token = await refreshSession()
        original.headers.Authorization = `Bearer ${token}`
        return api(original)
      } catch (refreshError) {
        expireSession()
        return Promise.reject(refreshError)
      }
    }

    // 403: autenticado pero sin permiso. Se avisa y la sesión sigue viva.
    if (status === 403) {
      showToast('No tienes permiso para realizar esta acción.', 'warning')
    }

    return Promise.reject(error)
  },
)

export default api
