# Plan de implementación frontend: SP-250 Roles perfiles y superadministrador

## 1. Resumen

Épica en `sst-auditor-agent-pro-frontend`. La barra lateral, las rutas y los botones dejan de leer el nombre del rol (`ADMINISTRADOR`, `AUDITOR_SST`, `CONSULTA`) y pasan a leer los códigos de permiso de la sesión. El superadministrador gestiona usuarios, perfiles y la matriz de permisos.

Hoy `UsuarioAutenticado` solo tiene `rol`. `guardRoles` y `*appSiTieneRol` comparan ese nombre. Casi todas las páginas de escritura usan `ROLES_ESCRITURA_SST` o `ROLES_ESCRITURA_DIAGNOSTICO`. La ruta `/ejemplo-sensible` es una demostración de roles. No hay pantalla de accesos.

Este plan cubre:

1. **SP-294** — `tienePermiso`, `guardPermiso`, `*appSiTienePermiso`, menú por permiso y migración de las páginas. Depende de SP-290 en el backend.
2. **SP-293** — módulo `/accesos` con usuarios, perfiles y matriz. Depende de SP-291 y SP-294.

**Dependencia:** el API vive en `sst-auditor-agent-pro-backend` (plan `SP-250_backend.md`):

| Método | Ruta | Uso |
|---|---|---|
| `GET` | `/api/v1/auth/yo` | `perfiles`, `permisos` y `rol` (puede ser nulo) |
| `GET` | `/api/v1/accesos/funcionalidades` | Catálogo para la matriz |
| `GET/POST/PATCH/PUT` | `/api/v1/accesos/usuarios` | Alta, edición, perfiles |
| `GET/POST/PATCH/PUT/DELETE` | `/api/v1/accesos/perfiles` | Perfiles y permisos |

El cliente **no** autoriza. Oculta menús y acciones. El API responde 403 si falta el permiso. El cliente **no** recalcula la Resolución 0312 ni NP/NR.

**Fuera de este plan:** modelo, catálogo, semilla, autorización del API y endpoints de accesos (SP-288, SP-292, SP-289, SP-290, SP-291). Tampoco: acceso por empresa, recuperación de contraseña, inicio de sesión con terceros, bitácora consultable ni alta de funcionalidades desde la pantalla.

Orden en este repo: SP-294 y después SP-293. `os-develop SP-250 SP-294` y luego `os-develop SP-250 SP-293`.

Stack activo: `frontend-angular` (Angular 17+, standalone).

## Estimación de puntos de historia

<!-- STORY_POINTS:16 -->
- **HU total**: 16 (suma de Fibonacci del corte frontend; la épica en Jira suma 46)
- **Justificación**: Confirma 8+8 de SP-294 y SP-293. Hay que migrar guard, directiva, menú y una decena de componentes, y construir tres superficies de administración. El API queda en backend.
- **Subtareas**:
  | Subtarea | Puntos | Nota |
  |---|---|---|
  | SP-294 | 8 | Guard, directiva, menú y migración de componentes |
  | SP-293 | 8 | Usuarios, perfiles y matriz de permisos |
<!-- /STORY_POINTS -->

## 2. Contexto de arquitectura

- Stack activo: `frontend-angular`
- Repo: `sst-auditor-agent-pro-frontend`
- Auth: `ServicioAutenticacion` hidrata `/auth/yo`. Interceptor Bearer existente.
- Guard actual: `guardRoles` lee `data.rolesPermitidos`. Directiva: `*appSiTieneRol`.
- Rutas actuales del shell: `dashboard`, `matriz-riesgos`, `diagnostico`, `planes-mejora/:autoevaluacionId`, `archivos`, `documentos`, `indicadores`, `consulta-normativa`, `ejemplo-sensible`.
- Componentes: OnPush, `templateUrl` + `styleUrls`, `@Input` / `@Output`. `input()` / `output()` / `model()` de signals siguen bloqueados.
- Shared: `app-tabla`, `app-modal` / `ServicioModal`, `app-boton`, `app-alerta`, campos de formulario.
- Errores: `mensajeErrorHttp` + `<app-alerta tipo="error">`.
- Gráficas: barras HTML o CSS. Esta épica no agrega librerías de charts.

| Capa | Archivos previstos |
|---|---|
| Auth | `usuario-autenticado.ts`, `servicio-autenticacion.ts`, `guard-permiso.ts`, `constantes-permisos.ts`; retirar `guard-roles.ts`, `constantes-roles.ts`, `datos-ruta-roles.ts` |
| Directiva | `si-tiene-permiso.directive.ts`; retirar `si-tiene-rol.directive.ts` |
| Layout | `barra-lateral`, `cabecera` |
| Features | páginas que hoy leen `rol`; nuevo `src/app/features/accesos/` |
| Rutas | `app.routes.ts`; retirar `/ejemplo-sensible` |
| Docs | README de los módulos afectados |

### Códigos que usa la UI

Los mismos del catálogo backend. Ejemplos: `inicio.ver`, `diagnostico.editar`, `matriz_riesgos.crear`, `evidencias.descargar`, `accesos.administrar`.

Rutas y permiso `ver`:

| Ruta | Permiso |
|---|---|
| `/dashboard` | `inicio.ver` |
| `/diagnostico` | `diagnostico.ver` |
| `/matriz-riesgos` | `matriz_riesgos.ver` |
| `/planes-mejora/:id` | `planes_mejora.ver` **y** `diagnostico.ver` |
| `/archivos` | `archivos.ver` |
| `/documentos` | `documentos.ver` |
| `/indicadores` | `indicadores.ver` |
| `/consulta-normativa` | `consulta_normativa.ver` |
| `/accesos` | `accesos.administrar` |

### Mapeo de subtareas

| Clave | Resumen | Pasos de este plan |
|---|---|---|
| SP-294 | Mostrar menú y acciones según permisos | 0, 1, 2, 3, 4, 6, 7 |
| SP-293 | Pantalla de accesos del superadministrador | 0, 5, 6, 7 |

## 3. Pasos de implementación

### Paso 0: Rama

```bash
git checkout develop
git pull origin develop
git checkout -b feature/SP-250-frontend
```

Prerrequisito de SP-294: SP-290 desplegado (`/auth/yo` con `permisos`). Prerrequisito de SP-293: SP-291 y SP-294.

### Paso 1 (SP-294): Sesión con permisos

- `UsuarioAutenticado` agrega `perfiles: { id, codigo, nombre }[]` y `permisos: string[]`. `rol` pasa a `RolUsuario | null`.
- `ServicioAutenticacion.tienePermiso(codigo)` consulta el conjunto de la sesión. Sin usuario, falso.
- Mientras `/auth/yo` no traiga `permisos` (despliegue intermedio), no inventar permisos a partir del rol en producción. Coordinar el despliegue: el frontend de SP-294 sale cuando el backend de SP-290 ya está arriba.
- Specs del servicio: hidratación, `tienePermiso` verdadero y falso, `rol` nulo.

### Paso 2 (SP-294): Guard y directiva

- `guardPermiso`: lee `data.permiso` (string) o `data.permisos` (todos requeridos). Sin sesión → `/login` con `returnUrl`. Sin permiso → `/acceso-denegado`. Espera `esperarHidratacion()`, igual que el guard de autenticación.
- `*appSiTienePermiso`: `@Input()` decorator, no signal input. Muestra el contenido si `tienePermiso`. Uso: `*appSiTienePermiso="'diagnostico.crear'"`.
- `constantes-permisos.ts` con los códigos usados en rutas y botones.
- Retirar `guardRoles`, `constantes-roles.ts`, `datos-ruta-roles.ts` y `*appSiTieneRol` cuando ya no queden usos.
- Specs: el guard redirige a `/acceso-denegado`; la directiva oculta el contenido.

### Paso 3 (SP-294): Rutas, menú y aterrizaje

- Cada ruta del shell lleva `canActivate: [guardPermiso]` y el `ver` de su funcionalidad. El plan de mejora exige `planes_mejora.ver` y `diagnostico.ver`.
- La barra lateral se genera desde una lista: ruta, etiqueta, icono y permiso. Sin el `ver`, el enlace no aparece.
- Al entrar a `/`, el usuario va al primer módulo permitido o a `/acceso-denegado` si no tiene ninguno. Hoy redirige a `dashboard`.
- Retirar `/ejemplo-sensible`, `PaginaEjemploSensibleComponent` y el enlace del inicio.
- Cabecera e inicio muestran los nombres de los perfiles, no el nombre del rol.
- Actualizar `app.routes.spec.ts` y los specs de login/guard que usan `/ejemplo-sensible` como URL de retorno: usar una ruta de negocio.

### Paso 4 (SP-294): Páginas y acciones

Sustituir comparaciones de rol por permiso de la acción. Separar el indicador único de escritura:

| Superficie | Permisos de acción |
|---|---|
| Inicio | `diagnostico.crear` (nueva autoevaluación), `inicio.descargar` (reporte ejecutivo) |
| Diagnóstico listado | `diagnostico.crear` |
| Detalle diagnóstico | `diagnostico.editar`, `diagnostico.finalizar`, `diagnostico.descargar` |
| Evidencias | `evidencias.ver`, `evidencias.crear`, `evidencias.eliminar`, `evidencias.descargar` |
| Plan de mejora | `planes_mejora.crear`, `editar`, `eliminar` |
| Matriz | `matriz_riesgos.crear`, `editar`, `eliminar` |
| Archivos | `archivos.crear`, `eliminar`, `descargar` |
| Documentos | `documentos.editar`, `descargar` |
| Indicadores | `indicadores.crear` |

- Las secciones que consultan otro módulo solo cargan con su permiso: autoevaluaciones y cumplimiento PHVA en inicio (`diagnostico.ver`), evidencias en diagnóstico (`evidencias.ver`) y enlaces entre módulos.
- Una página permitida no lanza peticiones a módulos para los que el usuario no tiene permiso.
- Un usuario con solo `matriz_riesgos.ver` y `matriz_riesgos.editar` puede editar y no ve crear ni eliminar.
- Los tres perfiles sembrados ven las mismas opciones que antes, salvo la ruta de demostración.
- Ningún componente compara nombres de rol.
- Actualizar README de los módulos afectados.

### Paso 5 (SP-293): Pantalla de accesos

Nuevo módulo `src/app/features/accesos/`, ruta `/accesos`, `guardPermiso` + `accesos.administrar`. Enlace en la barra lateral solo con ese permiso.

Estructura (una carpeta por componente, OnPush, `templateUrl` + `styleUrls`):

- `modelos/` — usuario, perfil, funcionalidad, permiso
- `servicios/servicio-accesos.ts` — HTTP contra `/accesos/*`; no capturar errores HTTP
- `paginas/pagina-accesos/` — contenedor con pestañas o secciones
- `componentes/` — tabla de usuarios, formulario de usuario, lista de perfiles, matriz de permisos

Comportamiento:

- **Usuarios**: tabla con nombre, correo, perfiles y estado. Crear y editar, asignar uno o varios perfiles, restablecer contraseña, activar o desactivar. El alta exige al menos un perfil.
- **Perfiles**: lista con número de usuarios. Crear, renombrar y eliminar. `SUPERADMIN` en solo lectura.
- **Matriz**: filas por funcionalidad y columnas por acción, generadas desde `GET /accesos/funcionalidades`. Marcar una acción marca también `ver`; desmarcar `ver` desmarca la fila. Los permisos `reservado` no se ofrecen. Una funcionalidad nueva del API aparece sin cambiar el código.
- Desactivar y eliminar piden confirmación (`ServicioModal`).
- Errores 409 y 422 muestran el mensaje del API (`ULTIMO_SUPERADMIN`, `PERFIL_DE_SISTEMA`, `PERMISO_VER_REQUERIDO`, etc.).
- Si el cambio afecta al usuario en sesión, recargar `/auth/yo`.
- Reutilizar `app-tabla`, modal, botón y alerta.
- Formularios `FormGroup` tipados. Contraseña como campo de secreto; no se muestra en listados.

### Paso 6: Pruebas

- Guard: sin permiso → `/acceso-denegado`; con permiso → activa.
- Directiva: oculta y muestra según `tienePermiso`.
- Menú: sin `diagnostico.ver` no aparece el enlace.
- Matriz: marcar `editar` marca `ver`; desmarcar `ver` limpia la fila; no envía reservados.
- Página de accesos: crear usuario, crear perfil, asignar permisos (HTTP mock).
- 409 del último superadministrador muestra el mensaje.
- Specs existentes de páginas: dejar de fijar `rol` y pasar `permisos`.
- `npm test` y cobertura ≥ 90 %.

### Paso 7: Documentación

- README de `accesos` y nota en los módulos cuyo control de UI pasó de rol a permiso.
- No tocar `api-spec.yml` del backend.

## 4. Orden de implementación

1. Paso 0 — rama `feature/SP-250-frontend`
2. Paso 1 — sesión (SP-294)
3. Paso 2 — guard y directiva (SP-294)
4. Paso 3 — rutas y menú (SP-294)
5. Paso 4 — páginas (SP-294)
6. Paso 5 — pantalla de accesos (SP-293)
7. Paso 6 — pruebas (en cada subtarea)
8. Paso 7 — documentación

## 5. Lista de verificación de pruebas

- [ ] `npm test` pasa con 0 fallos
- [ ] `npm run test:coverage` muestra ≥ 90 %
- [ ] `ng build` termina sin error
- [ ] Sin `accesos.administrar` no hay enlace y `/accesos` redirige a `/acceso-denegado`
- [ ] Sin el `ver` de un módulo, el menú lo oculta y la URL redirige
- [ ] Los tres perfiles sembrados ven las mismas opciones que antes, salvo la demostración
- [ ] Ningún componente compara nombres de rol
- [ ] Pruebas existentes de login y shell no se rompen

## 6. Referencia de herramientas

| Propósito | Comando |
|---|---|
| Build | `ng build` |
| Test | `npm test` |
| Run | `ng serve` |
| Lint | `npm run lint:eslint` |
| Coverage | `npm run test:coverage` |

## 7. Formato de respuesta de error

El API responde el contrato actual:

```json
{
  "codigo": "ULTIMO_SUPERADMIN",
  "mensaje": "Debe quedar al menos un superadministrador activo"
}
```

La pantalla muestra `mensaje` con `mensajeErrorHttp` y `<app-alerta tipo="error">`.

## 8. Dependencias

Ninguna librería nueva. No agregar Chart.js ni Recharts. No agregar SDK de Cloudflare.

## 9. Notas

- La autorización real está en el backend. El guard y la directiva son UX.
- `@Input()` / `@Output()`; no usar `input()` de signals.
- No copiar el proxy de Gemini, la multa ilustrativa ni el estado en memoria del mockup.
- El navegador no habla con R2.
- Tras SP-294, retirar los archivos de roles para que no quede un segundo camino de autorización en la UI.
- Verificar en el navegador: menú de Consulta, menú de Auditor, acceso denegado, pantalla de accesos y recarga de sesión tras cambiar un perfil.

## 10. Lista de verificación de implementación

- [ ] Standalone, OnPush, carpeta por componente, `templateUrl` + `styleUrls`
- [ ] Llamadas HTTP solo en servicios
- [ ] Formularios tipados
- [ ] Guard y directiva cubiertos por specs
- [ ] Matriz generada desde el API, no hardcodeada por módulo
- [ ] Cobertura ≥ 90 %
- [ ] README actualizados
