import {
  PublicClientApplication,
  type Configuration,
  type RedirectRequest,
} from '@azure/msal-browser'

export const redirectUri =
  import.meta.env.VITE_AZURE_REDIRECT_URI || window.location.origin + '/procos/login'
export const postLogoutRedirectUri =
  import.meta.env.VITE_AZURE_POST_LOGOUT_REDIRECT_URI || redirectUri

export const msalConfig: Configuration = {
  auth: {
    clientId: import.meta.env.VITE_AZURE_CLIENT_ID,
    authority: `https://login.microsoftonline.com/${import.meta.env.VITE_AZURE_TENANT_ID}`,
    redirectUri,
    postLogoutRedirectUri,
  },
  cache: {
    cacheLocation: 'sessionStorage',
  },
}

export const msalInstance = new PublicClientApplication(msalConfig)
export const msalReady: Promise<void> = msalInstance.initialize()

export const loginRequest: RedirectRequest = {
  scopes: [import.meta.env.VITE_AZURE_API_SCOPE],
}
