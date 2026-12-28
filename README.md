# procos

This template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Type Support for `.vue` Imports in TS

TypeScript cannot handle type information for `.vue` imports by default, so we replace the `tsc` CLI with `vue-tsc` for type checking. In editors, we need [Volar](https://marketplace.visualstudio.com/items?itemName=Vue.volar) to make the TypeScript language service aware of `.vue` types.

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
yarn
```

### Compile and Hot-Reload for Development

```sh
yarn dev
```

### Type-Check, Compile and Minify for Production

```sh
yarn build
```

### Lint with [ESLint](https://eslint.org/)

```sh
yarn lint
```

## Autenticación (MSAL + JWT propio)

Flujo, portado del patrón de *portalbascula*:

1. El botón llama a `login()` → `msalInstance.loginRedirect()`. La ruta de `?redirect=` viaja en el `state` de OAuth.
2. Azure regresa a la redirect URI. El guard del router llama una vez a `useAuth().init()`, que procesa `handleRedirectPromise()`
   y canjea el token de Azure en `POST /usuarios/loginSSO` por un JWT propio (`{ accessToken, expiresAt }`).
   El refresh token llega en una **cookie httpOnly**.
3. Se carga `GET /usuarios/me` y el guard manda a la ruta guardada o a `/inicio`.
4. Si no venimos de Azure (recarga o pestaña nueva), `init()` intenta `POST /usuarios/refresh` con la cookie.
5. `logout()` llama a `POST /usuarios/logout` (revoca el refresh y borra la cookie), olvida la cuenta de MSAL y vuelve al login. No cierra la sesión de Microsoft (el ADFS no regresa a la app); el siguiente login pide credenciales con `prompt=login`.

### Archivos

```
src/
├── auth/authConfig.ts    Configuración MSAL (clientId, tenant, scope, redirectUri por env)
├── auth/azure.ts         loginWithAzure, handleAzureRedirect, getAzureAccessToken, forgetAzureAccount
├── stores/session.ts     Store de Pinia `useSessionStore` (accessToken, user, status) en memoria
├── api/http.ts           Instancia axios: Bearer automático, refresh deduplicado en 401, aviso en 403
├── modules/login/composables/useAuth.ts  API para vistas y router: init, login, logout, user, isAuthenticated...
├── types/axios.d.ts      Declara _isRefreshCall y _retry en AxiosRequestConfig
└── router/index.ts       Guard async + qué hacer si la sesión expira
```

Usa `api` de `@/api/http` para **todas** las llamadas a la API: pone el `Authorization` solo.

### Variables de entorno (`.env.local`, plantilla en `.env.example`)

```ini
VITE_API_BASE_URL=https://localhost:7001/api
VITE_AZURE_CLIENT_ID=<client id de la SPA>
VITE_AZURE_TENANT_ID=<tenant id>
VITE_AZURE_API_SCOPE=api://<client id de la API>/access_as_user
# Opcionales: por defecto <origin>/procos/login
# VITE_AZURE_REDIRECT_URI=http://localhost:5173/procos/login
```

La redirect URI debe estar registrada en Entra ID como plataforma **SPA** (no "Web"), exactamente igual.

### Comportamiento ante errores

| Caso | Qué pasa |
| --- | --- |
| 401 en una llamada normal | Un solo `refresh` compartido entre llamadas simultáneas y reintento con el token nuevo |
| 401 en el `refresh` | Se limpia la sesión y, si había sesión, se va a `/login?redirect=<ruta actual>` |
| 403 | Solo un toast "No tienes permiso…". La sesión sigue |
| Falla el canje en `loginSSO` | Se queda en `/login` y la vista muestra el motivo en un toast |

### Lo que necesita el backend .NET 10

- **Endpoints**: `POST /usuarios/loginSSO` (valida el token de Azure, responde `{ accessToken, expiresAt }` y escribe la cookie),
  `POST /usuarios/refresh` (lee la cookie, rota el refresh y responde lo mismo), `GET /usuarios/me` y
  `POST /usuarios/logout` (revoca el refresh en BD y borra la cookie con las mismas opciones con que se creó).
  Si `/usuarios/me` devuelve otros campos, ajusta `AuthUser` en `stores/session.ts`.
- **CORS con credenciales**: con cookies no se puede usar `AllowAnyOrigin`; hay que listar los orígenes.

  ```csharp
  builder.Services.AddCors(o => o.AddPolicy("procos-web", p => p
      .WithOrigins(builder.Configuration.GetSection("Cors:Origins").Get<string[]>()!)
      .AllowAnyHeader()
      .AllowAnyMethod()
      .AllowCredentials()));
  // ...
  app.UseCors("procos-web"); // antes de UseAuthentication/UseAuthorization
  ```

- **Cookie del refresh**:

  ```csharp
  Response.Cookies.Append("procos_refresh", refreshToken, new CookieOptions
  {
      HttpOnly = true,
      Secure = true,                  // obligatorio si SameSite=None
      SameSite = SameSiteMode.Strict, // front y API en el mismo sitio (p. ej. app.bsm.com y api.bsm.com)
      // SameSite = SameSiteMode.None, // solo si front y API están en dominios distintos (otro sitio)
      Path = "/api/usuarios",         // la cookie solo viaja a refresh/logout
      Expires = DateTimeOffset.UtcNow.AddDays(7),
  });
  ```

  `SameSite` compara el *sitio* (dominio registrable), no el origen: `localhost:5173` → `localhost:7001` es el mismo sitio.
  Con `SameSite=None` agrega protección CSRF en `refresh`/`logout` (p. ej. validar el header `Origin`).
- **Dos esquemas JWT**: `loginSSO` valida el token de Entra ID (`Microsoft.Identity.Web`, audiencia = la API);
  el resto de endpoints valida el JWT propio. Configura ambos esquemas y pon `[Authorize(AuthenticationSchemes = "AzureAd")]`
  solo en `loginSSO`.
- **Rotación**: si `refresh` rota el token, invalida el anterior. El front ya deduplica, así que no debe llegar un doble refresh desde una misma pestaña.
