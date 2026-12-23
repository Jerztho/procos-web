import { ref } from 'vue'
import { getAzureAccessToken, handleAzureRedirect, loginWithAzure, logoutAzure } from '@/auth/azure'
import { storeToRefs } from 'pinia'
import { useSessionStore, type AuthUser } from '@/stores/session'
import { api, refreshSession } from '@/api/http'
import { showToast } from '@/utils/notify'

export type { AuthUser } from '@/stores/session'

/** Error del último intento de login (la vista lo muestra como toast al montarse). */
const authError = ref<string | null>(null)
/** Ruta a la que volver después del login (llega en el `state` de Azure). */
let returnTo: string | null = null
let initPromise: Promise<void> | null = null

/** Solo rutas internas (`/algo`), nunca `//dominio` ni URLs absolutas. */
function safeInternalPath(path: string | null | undefined): string | null {
  return path && path.startsWith('/') && !path.startsWith('//') ? path : null
}

/** Fila de usuario que devuelve la API (`DatosUsuario`). */
interface DatosUsuario {
  usuario: string
  nombreCompleto: string | null
  token: string
  expiresAt: string
  [key: string]: unknown
}

/** Envoltura estándar de la API (`RespuestaAPI<T>`). */
interface RespuestaAPI<T> {
  isSuccess: boolean
  message: string | null
  result: T
}

/** Respuesta de `GET /usuarios/me`: sale de los claims del JWT, `fullName` trae el usuario. */
interface UsuarioMe {
  id: string
  idIngenio: string
  fullName: string
}

async function loadCurrentUser(): Promise<void> {
  const { data } = await api.get<UsuarioMe>('/usuarios/me')
  useSessionStore().setUser({
    idUsuario: data.id,
    idIngenio: Number(data.idIngenio),
    name: data.fullName,
    username: data.fullName,
  })
}

/** Canjea el token de Azure por el JWT propio de la API (el refresh llega como cookie httpOnly). */
async function exchangeAzureForSession(azureToken: string): Promise<void> {
  const { data } = await api.post<RespuestaAPI<DatosUsuario[]>>('/usuarios/loginSSO', null, {
    headers: { Authorization: `Bearer ${azureToken}` },
    _retry: true, // un 401 aquí significa "usuario no autorizado", no "token vencido"
  })
  const datos = data.result?.[0]
  if (!datos?.token) throw new Error('loginSSO no devolvió los datos de la sesión.')

  // El login ya trae los datos del usuario: no hace falta pedir /usuarios/me.
  const { token, expiresAt, ...perfil } = datos
  const session = useSessionStore()
  session.setTokens({ accessToken: token, expiresAt })
  session.setUser({
    ...perfil,
    name: datos.nombreCompleto || datos.usuario,
    username: datos.usuario,
  })
}

/** Recupera la sesión con la cookie de refresh (recarga de página, pestaña nueva). */
async function bootstrapSession(): Promise<void> {
  try {
    await refreshSession()
    await loadCurrentUser()
  } catch {
    useSessionStore().clearSession()
  }
}

/** Si venimos de Azure, canjea el token; si no, intenta recuperar la sesión por cookie. */
async function initialize(): Promise<void> {
  const session = useSessionStore()
  session.status = 'authenticating'
  let result: Awaited<ReturnType<typeof handleAzureRedirect>>
  try {
    result = await handleAzureRedirect()
  } catch (err) {
    console.error(err)
    authError.value = 'Microsoft Entra ID rechazó el inicio de sesión. Intenta de nuevo.'
    session.clearSession()
    return
  }

  if (!result) return bootstrapSession()

  returnTo = safeInternalPath(result.state)
  try {
    await exchangeAzureForSession(result.accessToken || (await getAzureAccessToken()))
    showToast('Sesión SSO verificada. Cargando tu ingenio y frentes asignados...', 'success')
  } catch (err) {
    console.error(err)
    authError.value =
      'Tu cuenta no tiene acceso a PROCOS o la API no respondió. Contacta a soporte.'
    session.clearSession()
  }
}

/**
 * Autenticación de PROCOS:
 * MSAL (redirect) → la API canjea el token de Azure por un JWT propio → refresh en cookie httpOnly.
 */
export function useAuth() {
  const session = useSessionStore()
  const { user, status, isAuthenticated, isAuthenticating } = storeToRefs(session)

  /** Llamar una vez antes de la primera navegación (lo hace el guard del router). */
  function init(): Promise<void> {
    initPromise ??= initialize()
    return initPromise
  }

  /** Redirige a Microsoft. La promesa no se resuelve porque la página navega. */
  function login(redirect?: string): Promise<never> {
    authError.value = null
    session.status = 'authenticating'
    return loginWithAzure(safeInternalPath(redirect) ?? undefined).catch((err: unknown) => {
      session.status = 'unauthenticated'
      throw err
    })
  }

  /** Revoca el refresh en la API (borra la cookie) y luego cierra la sesión de Microsoft. */
  async function logout(): Promise<void> {
    try {
      await api.post('/usuarios/logout', null, { _retry: true })
    } catch (err) {
      console.warn('No se pudo revocar la sesión en la API:', err)
    }
    session.clearSession()
    await logoutAzure()
  }

  /** Devuelve (y olvida) la ruta guardada antes de ir a Azure. */
  function consumeReturnTo(): string | null {
    const path = returnTo
    returnTo = null
    return path
  }

  function consumeError(): string | null {
    const message = authError.value
    authError.value = null
    return message
  }

  return {
    user,
    status,
    isAuthenticated,
    isAuthenticating,
    init,
    login,
    logout,
    consumeReturnTo,
    consumeError,
  }
}
