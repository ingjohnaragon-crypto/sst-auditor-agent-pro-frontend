# Plan de implementación frontend: SP-251 Paramétricas normativas

## 1. Resumen

Épica en `sst-auditor-agent-pro-frontend`. El cliente deja las escalas GTC 45 y el umbral 85 escritos en código, lee las vigencias del API y ofrece la pantalla para consultar y publicar paramétricas.

Hoy:

- `ServicioCalculoRiesgoGtc45` tiene `ND_VALIDOS`, `NE_VALIDOS`, `NC_VALIDOS` y los rangos de NR fijos. Lo usa `dialogo-formulario-matriz`.
- `NivelDeficiencia` es el tipo cerrado `10 | 6 | 2 | 0`.
- `resultado-finalizacion.component.html` dice «umbral 85 %». El gráfico PHVA ya lee `umbral_plan_mejora` del API.
- Indicadores no envían el factor 240000. No hay pantalla de paramétricas.

Este plan cubre:

1. **SP-296** — preview de la matriz con `GET /parametricas/vigentes/GTC45`. NP y NR persistidos siguen saliendo del backend.
2. **SP-297** — el resultado de finalización muestra el umbral de la vigencia, no el 85 fijo.
3. **SP-298** — el detalle de diagnóstico y de matriz muestra la vigencia con la que se calculó.
4. **SP-300** — módulo `/parametricas` para listar, ver historial, impacto y publicar.

**Dependencia:** el API vive en `sst-auditor-agent-pro-backend` (plan `SP-251_backend.md`):

| Método | Ruta | Uso |
|---|---|---|
| `GET` | `/api/v1/parametricas/vigentes/GTC45` | Preview de matriz (`matriz_riesgos.ver`) |
| `GET` | `/api/v1/parametricas/vigentes/RES312` | Umbral si el detalle aún no lo trae (`diagnostico.ver`) |
| `GET` | `/api/v1/autoevaluaciones/{id}` y cumplimiento PHVA | Umbral y mapa de vigencias de esa evaluación |
| `GET` | `/api/v1/parametricas` y detalle / historial / impacto | Pantalla de administración |
| `POST` | `/api/v1/parametricas/{codigo}/vigencias` | Publicar (`parametricas.publicar`) |

El cliente **no** autoriza. Oculta menú y botón de publicar. El API responde 403 si falta el permiso. El cliente **no** recalcula la Resolución 0312. El preview de NP/NR es solo ayuda visual; al guardar mandan los derivados del backend.

**Fuera de este plan:** modelo, motores, congelado, API y catálogo de permisos (SP-295, SP-296 backend, SP-297 backend, SP-298 backend, SP-299, SP-301). SP-301 no cambia la UI: el factor no viaja al cliente.

Orden en este repo: SP-296 (preview), SP-297 (umbral), SP-298 (detalle), SP-300 (pantalla). `os-develop SP-251 SP-296` y así sucesivamente. SP-300 espera SP-299 en backend.

Stack activo: `frontend-angular` (Angular 17+, standalone).

## Estimación de puntos de historia

<!-- STORY_POINTS:15 -->
- **HU total**: 15 (suma del corte frontend; la épica en Jira suma 50)
- **Justificación**: SP-300 se confirma en 8 (listado, detalle, publicación e impacto). El preview de matriz, el umbral de finalización y el detalle de vigencia no estaban desglosados en Jira como trabajo de pantalla; se estiman 3+2+2 para no dejar el criterio «el preview usa las escalas del API» sin dueño en este repo.
- **Subtareas**:
  | Subtarea | Puntos | Nota |
  |---|---|---|
  | SP-296 | 3 | Preview de matriz con escalas del API |
  | SP-297 | 2 | Umbral de finalización desde la vigencia |
  | SP-298 | 2 | Vigencia visible en detalle de diagnóstico y matriz |
  | SP-300 | 8 | Listado, detalle, publicación e impacto |
<!-- /STORY_POINTS -->

## 2. Contexto de arquitectura

- Stack activo: `frontend-angular`
- Repo: `sst-auditor-agent-pro-frontend`
- Auth: `ServicioAutenticacion.tienePermiso`. Guard: `guardPermiso`. Directiva: `*appSiTienePermiso`.
- Menú: `ENLACES_MENU` en `constantes-permisos.ts`. Rutas del shell con `guardPermiso`.
- Componentes: OnPush, `templateUrl` + `styleUrls`, `@Input` / `@Output`. `input()` / `output()` / `model()` de signals siguen bloqueados.
- Shared: `app-tabla`, `app-modal` / `ServicioModal`, `app-boton`, `app-alerta`.
- Errores: `mensajeErrorHttp` + `<app-alerta tipo="error">`.
- Gráficas: barras HTML o CSS. Esta épica no agrega librerías de charts.
- Referencia de pantalla: `src/app/features/accesos/` (SP-293).

| Capa | Archivos previstos |
|---|---|
| Auth | `constantes-permisos.ts` (`PARAMETRICAS_VER`, `PARAMETRICAS_PUBLICAR`, enlace de menú) |
| Matriz | `servicio-calculo-riesgo-gtc45.ts`, `matriz-riesgos.model.ts`, `dialogo-formulario-matriz` |
| Diagnóstico | `resultado-finalizacion`, detalle, modelos de autoevaluación y cumplimiento |
| Feature nueva | `src/app/features/parametricas/` |
| Rutas | `app.routes.ts` |
| Docs | README de paramétricas, matriz y diagnóstico |

### Permisos de UI

| Superficie | Permiso |
|---|---|
| Preview GTC 45 | `matriz_riesgos.ver` (la ruta de matriz ya lo exige) |
| `/parametricas` y enlace | `parametricas.ver` |
| Formulario de publicar | `parametricas.publicar` |

### Mapeo de subtareas

| Clave | Resumen | Pasos de este plan |
|---|---|---|
| SP-296 | Leer las escalas GTC 45 desde la paramétrica vigente | 0, 1, 5, 6 |
| SP-297 | Leer pesos y umbrales de la Resolución 0312 desde la paramétrica | 0, 2, 5, 6 |
| SP-298 | Congelar la versión de paramétrica en cada evaluación | 0, 3, 5, 6 |
| SP-300 | Crear la pantalla de paramétricas normativas | 0, 4, 5, 6 |

## 3. Pasos de implementación

### Paso 0: Rama

```bash
git checkout develop
git pull origin develop
git checkout -b feature/SP-251-frontend
```

Prerrequisito de SP-296 frontend: backend SP-296 y `GET /parametricas/vigentes/GTC45`. Prerrequisito de SP-300: backend SP-299.

Al empezar cada subtarea: `os-develop SP-251 <SUB>`.

### Paso 1 (SP-296): Preview de matriz

- Servicio HTTP (puede vivir en matriz o en un servicio compartido de paramétricas) que pide `GET /parametricas/vigentes/GTC45`.
- `ServicioCalculoRiesgoGtc45` recibe las escalas y umbrales de esa respuesta. Quitar los `Set` fijos como fuente.
- `NivelDeficiencia`, `NivelExposicion` y `NivelConsecuencia` pasan a `number`. La validez la decide la vigencia cargada.
- El diálogo de la matriz carga las escalas al abrir. Si el API falla, muestra el error y no inventa NP/NR.
- Selects de ND, NE y NC se arman con los valores de la vigencia.
- Al guardar, la pantalla muestra NP, NR, interpretación y aceptabilidad de la respuesta del backend, no solo el preview.
- Specs: con semilla, 10×4×100 sigue dando NP 40 y NR 4000; un ND fuera de la vigencia no calcula; el servicio HTTP se mockea.

### Paso 2 (SP-297): Umbral en diagnóstico

- `ResultadoFinalizacionComponent` recibe `umbralPlanMejora` y deja de escribir «85 %».
- El padre pasa `cumplimiento.umbral_plan_mejora` (o el umbral del detalle cuando el backend lo exponga).
- El gráfico PHVA ya usa el umbral del API; no recalcular el puntaje en el cliente.
- Specs: umbral `80.00` aparece en el mensaje; el 85 hardcodeado desaparece.

### Paso 3 (SP-298): Vigencia en el detalle

- Modelos de autoevaluación y evaluación de riesgo agregan el mapa de vigencias y las fechas que devuelva el API.
- Detalle de diagnóstico y ficha de evaluación en matriz muestran código de vigencia o fechas `vigencia_desde` / `vigencia_hasta`, en solo lectura.
- Reabrir una evaluación cerrada muestra puntaje, NP y NR persistidos. No se pide un recálculo al backend por el solo hecho de abrir.
- Specs: el detalle pinta la vigencia mockeada.

### Paso 4 (SP-300): Pantalla de paramétricas

Nuevo módulo `src/app/features/parametricas/`, ruta `/parametricas`, `guardPermiso` + `parametricas.ver`. Entrada en `ENLACES_MENU`.

Estructura (una carpeta por componente, OnPush, `templateUrl` + `styleUrls`):

- `modelos/` — parámetro, vigencia, impacto
- `servicios/servicio-parametricas.ts` — HTTP contra `/parametricas/*`; no capturar errores HTTP
- `paginas/pagina-parametricas/` — listado agrupado por norma
- `paginas/pagina-detalle-parametrica/` — vigencia activa e historial
- `componentes/` — tabla por norma, detalle de valor en solo lectura, formulario de publicación, resumen de impacto

Comportamiento:

- Listado: norma, código, vigencia activa y fechas.
- Detalle: valor JSON en solo lectura. No hay botón de editar una vigencia publicada.
- Publicar: visible solo con `*appSiTienePermiso="'parametricas.publicar'"`. Fecha desde y editor del valor acorde al código.
- Antes de confirmar: `GET .../impacto` y texto con cuántas autoevaluaciones, evaluaciones de riesgo y períodos quedarían en la vigencia anterior. Confirmación con `ServicioModal`.
- 409 `VIGENCIA_EN_USO` o `VIGENCIA_SOLAPADA` y 422 muestran `mensaje` del API.
- Tras publicar, recargar listado y detalle.
- Con `parametricas.ver` y sin `parametricas.publicar` se consulta y no se publica.
- Formularios `FormGroup` tipados.

### Paso 5: Pruebas

- Preview: escalas mockeadas; ND inválido; error HTTP.
- Finalización: umbral dinámico.
- Detalle: vigencia visible.
- Guard: sin `parametricas.ver` → `/acceso-denegado`.
- Menú: sin el permiso no aparece el enlace.
- Pantalla: listado, impacto, publicar (HTTP mock), 409, modo solo lectura.
- Specs existentes de matriz y diagnóstico: dejar de asumir constantes GTC 45 y umbral 85 fijo donde el componente ya no las use.
- `npm test` y cobertura ≥ 90 %.

### Paso 6: Documentación

- README de `parametricas`.
- Nota en README de matriz: el preview lee la vigencia; el backend persiste NP/NR.
- Nota en README de diagnóstico: el umbral sale del API.
- No tocar `api-spec.yml` del backend.

## 4. Orden de implementación

1. Paso 0 — rama `feature/SP-251-frontend`
2. Paso 1 — preview de matriz (SP-296)
3. Paso 2 — umbral de finalización (SP-297)
4. Paso 3 — vigencia en detalle (SP-298)
5. Paso 4 — pantalla de paramétricas (SP-300)
6. Paso 5 — pruebas (en cada subtarea)
7. Paso 6 — documentación

## 5. Lista de verificación de pruebas

- [ ] `npm test` pasa con 0 fallos
- [ ] `npm run test:coverage` muestra ≥ 90 %
- [ ] `ng build` termina sin error
- [ ] Sin `parametricas.ver` no hay enlace y `/parametricas` redirige a `/acceso-denegado`
- [ ] Con `ver` y sin `publicar` no aparece el formulario de publicación
- [ ] El preview de matriz usa escalas mockeadas del API
- [ ] El resultado de finalización no hardcodea 85
- [ ] Pruebas existentes de matriz, diagnóstico y shell no se rompen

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
  "codigo": "VIGENCIA_SOLAPADA",
  "mensaje": "Ya existe una vigencia que se cruza con la fecha indicada"
}
```

La pantalla muestra `mensaje` con `mensajeErrorHttp` y `<app-alerta tipo="error">`.

## 8. Dependencias

Ninguna librería nueva. No agregar Chart.js ni Recharts. No agregar SDK de Cloudflare. El editor de valor puede ser un `textarea` JSON o campos según el código; no hace falta un editor de terceros.

## 9. Notas

- La autorización real está en el backend. El guard y la directiva son UX.
- `@Input()` / `@Output()`; no usar `input()` de signals.
- El cliente no recalcula el puntaje 0312. El preview GTC 45 no sustituye la respuesta del PUT/POST de la matriz.
- No copiar el proxy de Gemini, la multa ilustrativa ni el estado en memoria del mockup.
- El navegador no habla con R2.
- Verificar en el navegador: preview de matriz, finalización con umbral, detalle con vigencia, menú sin permiso, consulta, publicación e impacto.

## 10. Lista de verificación de implementación

- [ ] Standalone, OnPush, carpeta por componente, `templateUrl` + `styleUrls`
- [ ] Llamadas HTTP solo en servicios
- [ ] Formularios tipados
- [ ] Guard cubierto por specs
- [ ] Sin constantes GTC 45 como fuente del preview
- [ ] Cobertura ≥ 90 %
- [ ] README actualizados
