# Autenticación HTTP (JWT)

Módulo de sesión, interceptor Bearer, guards de ruta y autorización UX.

## Storage

- `token_acceso` y `token_refresco` se guardan en **memoria** + **`sessionStorage`**.
- Claves: `sst.token_acceso`, `sst.token_refresco`.
- **No** se usa `localStorage` (persistencia entre sesiones y mayor superficie XSS).
- Los tokens **nunca** se escriben en consola.

## Flujo 401 / refresh

1. El interceptor añade `Authorization: Bearer <token_acceso>` a peticiones hacia `environment.apiBaseUrl`.
2. Excluye `/auth/login` y `/auth/refresh`.
3. Ante `401`, `ServicioAutenticacion.refrescarToken()` ejecuta un único refresh compartido (single-flight).
4. Reintenta la petición original con el nuevo token.
5. Si el refresh falla → limpia sesión y navega a `/login`.

## Guards (UX, no seguridad)

> Los guards y `*appSiTienePermiso` solo controlan navegación/UI. La autorización real la impone el backend con `requerir_permiso`.

| Guard | Comportamiento |
|---|---|
| `guardAutenticacion` | Sin sesión → `/login?returnUrl=...` |
| `guardPermiso` | Lee `data.permiso` o `data.permisos`; sin permiso → `/acceso-denegado` |
| `guardAterrizaje` | `/` va al primer módulo permitido o a `/acceso-denegado` |

Componer en rutas de módulo: `canActivate: [guardPermiso]` con el `ver` de la funcionalidad. `/accesos` exige `accesos.administrar`.

`/auth/yo` entrega `perfiles` y `permisos`. El cliente no inventa permisos a partir de `rol`.

## Archivos

| Archivo | Rol |
|---|---|
| `servicio-autenticacion.ts` | login, refresh, yo, logout, `tienePermiso` |
| `almacen-tokens.ts` | persistencia de tokens |
| `interceptor-autenticacion.ts` | Bearer + refresh automático |
| `guard-autenticacion.ts` | sesión requerida |
| `guard-permiso.ts` | permiso en `route.data` |
| `guard-aterrizaje.ts` | primer módulo permitido |
| `constantes-permisos.ts` | códigos usados en rutas y menú |
| `resolver-url-retorno.ts` | evita open-redirect en `returnUrl` |
