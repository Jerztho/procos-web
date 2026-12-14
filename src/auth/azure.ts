import { InteractionRequiredAuthError, type AuthenticationResult } from '@azure/msal-browser'
import { loginRequest, msalInstance, msalReady, postLogoutRedirectUri } from './authConfig'

/** Promesa que nunca se resuelve: el navegador ya se va a Azure y no hay nada que devolver. */
const navigatingAway = (): Promise<never> => new Promise<never>(() => {})

/**
 * Redirige al login de Microsoft.
 * `returnTo` viaja en el `state` de OAuth y vuelve en `result.state` (no se pierde el `?redirect=`).
 */
export async function loginWithAzure(returnTo?: string): Promise<never> {
  await msalReady
  await msalInstance.loginRedirect({ ...loginRequest, state: returnTo })
  return navigatingAway()
}

/** Procesa la respuesta de Azure. Devuelve `null` si no venimos de un redirect. */
export async function handleAzureRedirect(): Promise<AuthenticationResult | null> {
  await msalReady
  const result = await msalInstance.handleRedirectPromise()
  if (result?.account) msalInstance.setActiveAccount(result.account)
  return result
}

/** Token de Azure para la API. Si hace falta interacción, redirige y la promesa no se resuelve. */
export async function getAzureAccessToken(): Promise<string> {
  await msalReady
  const account = msalInstance.getActiveAccount()
  if (!account) throw new Error('No hay sesión activa de Microsoft Entra ID')

  try {
    const result = await msalInstance.acquireTokenSilent({ ...loginRequest, account })
    return result.accessToken
  } catch (err) {
    if (err instanceof InteractionRequiredAuthError) {
      await msalInstance.acquireTokenRedirect({ ...loginRequest, account })
      return navigatingAway()
    }
    throw err
  }
}

/** Cierra la sesión de Microsoft y vuelve a `postLogoutRedirectUri`. */
export async function logoutAzure(): Promise<void> {
  await msalReady
  const account = msalInstance.getActiveAccount() ?? undefined
  // Sin cuenta (p. ej. sesión recuperada por cookie en otra pestaña) Azure muestra el selector de cuenta.
  await msalInstance.logoutRedirect({
    account,
    logoutHint: account?.username,
    postLogoutRedirectUri,
  })
}
