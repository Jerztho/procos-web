import { InteractionRequiredAuthError, type AuthenticationResult } from '@azure/msal-browser'
import { loginRequest, msalInstance, msalReady, postLogoutRedirectUri } from './authConfig'

const navigatingAway = (): Promise<never> => new Promise<never>(() => {})

export async function loginWithAzure(returnTo?: string): Promise<never> {
  await msalReady
  await msalInstance.loginRedirect({ ...loginRequest, state: returnTo })
  return navigatingAway()
}

export async function handleAzureRedirect(): Promise<AuthenticationResult | null> {
  await msalReady
  const result = await msalInstance.handleRedirectPromise()
  if (result?.account) msalInstance.setActiveAccount(result.account)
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

export async function logoutAzure(): Promise<void> {
  await msalReady
  const account = msalInstance.getActiveAccount() ?? undefined
  await msalInstance.logoutRedirect({
    account,
    logoutHint: account?.username,
    postLogoutRedirectUri,
  })
}
