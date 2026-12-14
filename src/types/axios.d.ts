import 'axios'

declare module 'axios' {
  interface AxiosRequestConfig {
    /** Marca la llamada a `/usuarios/refresh`: no lleva Bearer y un 401 ahí cierra la sesión. */
    _isRefreshCall?: boolean
    /** La petición ya se reintentó tras un refresh (o no debe reintentarse). */
    _retry?: boolean
  }
}
