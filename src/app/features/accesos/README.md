# Feature: accesos

Pantalla del superadministrador para usuarios, perfiles y matriz de permisos (SP-293 / épica SP-250).

## API

- `GET /accesos/funcionalidades`
- `GET/POST/PATCH/PUT /accesos/usuarios`
- `GET/POST/PATCH/PUT/DELETE /accesos/perfiles`

El cliente no autoriza. El API responde 403 si falta `accesos.administrar`. Los usuarios se desactivan; no se borran.

## Permisos

- Ruta `/accesos` y enlace de la barra lateral: `accesos.administrar`.
- `SUPERADMIN` se muestra en solo lectura.
- Los permisos `reservado` se ven en la matriz y no se asignan a perfiles comunes.

## Comportamiento

- Usuarios y perfiles se listan en tablas con acciones de icono en cada fila.
- Desde un perfil, el icono de matriz abre los permisos de ese perfil.
- La matriz muestra el perfil activo y alterna renglones blancos y `slate-50`.
- El renglón Accesos muestra `administrar`, marcado solo en Superadministrador.
- El alta de usuario exige al menos un perfil.
- Marcar una acción marca también `ver`; desmarcar `ver` limpia la fila.
- Una funcionalidad nueva del API aparece sin cambiar el código.
- Si el cambio afecta al usuario en sesión, se recarga `/auth/yo`.
- Los errores 409 y 422 muestran el `mensaje` del API.

## Ruta

`/accesos` (shell autenticado).
