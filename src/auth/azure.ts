import { InteractionRequiredAuthError, type AuthenticationResult } from '@azure/msal-browser'
import { loginRequest, msalInstance, msalReady } from './authConfig'

const FORCE_CREDENTIALS_KEY = 'procos.pedirCredenciales'

const navigatingAway = (): Promise<never> => new Promise<never>(() => {})

export async function loginWithAzure(returnTo?: string): Promise<never> {
  await msalReady
  const forceCredentials = localStorage.getItem(FORCE_CREDENTIALS_KEY) !== null
  await msalInstance.loginRedirect({
    ...loginRequest,
    state: returnTo,
    prompt: forceCredentials ? 'login' : undefined,
  })
  return navigatingAway()
}

export async function handleAzureRedirect(): Promise<AuthenticationResult | null> {
  await msalReady
  const result = await msalInstance.handleRedirectPromise()
  if (result?.account) {
    msalInstance.setActiveAccount(result.account)
    localStorage.removeItem(FORCE_CREDENTIALS_KEY)
  }
  return result
}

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

/**
 * Olvida la cuenta en este navegador sin pasar por el cierre de sesión de Microsoft: el ADFS de la
 * empresa no regresa a la app. A cambio, el siguiente login pide credenciales (ver loginWithAzure).
 */
export async function forgetAzureAccount(): Promise<void> {
  localStorage.setItem(FORCE_CREDENTIALS_KEY, '1')
  await msalReady
  msalInstance.setActiveAccount(null)
  await msalInstance.clearCache()
}
