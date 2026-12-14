/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_BASE_URL: string
  readonly VITE_AZURE_CLIENT_ID: string
  readonly VITE_AZURE_TENANT_ID: string
  readonly VITE_AZURE_API_SCOPE: string
  /** Opcional. Por defecto `<origin>/procos/login`. */
  readonly VITE_AZURE_REDIRECT_URI?: string
  /** Opcional. Por defecto igual a la redirect URI. */
  readonly VITE_AZURE_POST_LOGOUT_REDIRECT_URI?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
