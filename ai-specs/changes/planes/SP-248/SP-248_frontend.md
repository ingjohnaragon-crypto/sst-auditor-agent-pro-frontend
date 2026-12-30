# Plan de implementación frontend: SP-248 Asistencia para valoración del riesgo

## 1. Resumen

Épica en `sst-auditor-agent-pro-frontend`. El auditor pide una sugerencia, ve ND, NE, NC y la justificación, puede editarlos y **recién entonces** guarda por el API actual de la matriz. Cerrar el diálogo sin confirmar no modifica la evaluación. Tras guardar, NP y NR mostrados son los que recalcula el backend.

También entrega el panel de consulta normativa: preguntas sobre Decreto 1072 y Resolución 0312, con aviso de que es apoyo y no reemplaza la calificación. El panel no escribe matriz ni diagnóstico.

El navegador **no** llama al proveedor del modelo y **no** recibe la clave. Toda sugerencia pasa por el API autenticado.

**Dependencia:** el API de este corte vive en `sst-auditor-agent-pro-backend` (plan `SP-248_backend.md`):

| Método | Ruta | Uso |
|---|---|---|
| `POST` | `/api/v1/peligros/{peligro_id}/sugerencias/valoracion` | ND, NE, NC y justificación; no persiste |
| `POST` | `/api/v1/evaluaciones-riesgo/{id}/sugerencias/controles` | Controles y cita; no persiste |
| `POST` | `/api/v1/empresas/{empresa_id}/consultas-normativas` | Respuesta normativa y aviso |
| `PUT` | `/api/v1/peligros/{id}/evaluacion` | Guardado actual, tras confirmar |
| `POST` | `/api/v1/evaluaciones-riesgo/{id}/controles` | Alta actual de controles, tras confirmar |

Sugerencias: `ADMINISTRADOR` y `AUDITOR_SST`. Consulta normativa: cualquier rol autenticado, incluido `CONSULTA`.

**Fuera de alcance:** contrato, proveedor y persistencia (SP-277, SP-278, SP-279 y el API de SP-281), proxy Express del mockup, escribir ND/NE/NC sin confirmación, estimar multas.

Stack activo: `frontend-angular` (Angular 17+, standalone).

## Estimación de puntos de historia

<!-- STORY_POINTS:8 -->
- **HU total**: 8 (Fibonacci del corte frontend; la épica en Jira suma 28)
- **Justificación**: SP-280 son 5 puntos (diálogo, confirmación y guardado por el API actual). El panel de SP-281 comparte servicio, empresa activa y aviso; en este repo se estima el resto de esa subtarea en 3. El API queda en backend.
- **Subtareas**:
  | Subtarea | Puntos | Nota |
  |---|---|---|
  | SP-280 | 5 | Confirmar sugerencia en la planilla |
  | SP-281 | 8 | Panel Angular; el API es backend |
  | SP-277 | 5 | Contrato backend |
  | SP-278 | 5 | Proveedor backend |
  | SP-279 | 5 | Controles y cita en backend |
<!-- /STORY_POINTS -->

## 2. Contexto de arquitectura

- Stack activo: `frontend-angular`
- Repo: `sst-auditor-agent-pro-frontend`
- Matriz actual: `PaginaMatrizRiesgosComponent`, `DialogoFormularioMatrizComponent`, `ServicioMatrizRiesgos`
- Auth: interceptor Bearer existente. Sin empresa activa no se llama al API de consulta.
- Errores: `mensajeErrorHttp` + `<app-alerta tipo="error">`
- Componentes: OnPush, `templateUrl` + `styleUrls`, `@Input` / `@Output` (signals de input bloqueados)
- Escritura en UI: `ROLES_ESCRITURA_SST`. `CONSULTA` no ve el botón de sugerir valoración ni el de sugerir controles.
- NP y NR: al guardar, pintar los valores de la respuesta del `PUT` de evaluación. El preview local de `ServicioCalculoRiesgoGtc45` no sustituye esa respuesta.
- El cliente no envía la clave del modelo ni habla con el proveedor.

| Capa | Archivos previstos |
|---|---|
| Modelos | `src/app/features/matriz-riesgos/modelos/` (sugerencia) y `src/app/features/consulta-normativa/modelos/` |
| Servicios | `servicio-asistencia-riesgo.ts`, `servicio-consulta-normativa.ts` (+ specs) |
| Matriz | diálogo o panel de confirmación en el formulario de evaluación; propuesta de controles |
| Panel | `paginas/pagina-consulta-normativa/` |
| Rutas / nav | `app.routes.ts`, `barra-lateral` |
| Docs | README breve de la feature de consulta |

### Mapeo de subtareas

| Subtarea | Resumen | Pasos de implementación |
|---|---|---|
| SP-280 | Confirmar la sugerencia en la planilla | Pasos 1, 2, 3, 5 |
| SP-281 | Panel de consulta normativa | Pasos 1, 2, 4, 5 |
| SP-277 | Contrato de sugerencia | Fuera de este repo — plan backend |
| SP-278 | Proveedor detrás de la sesión | Fuera de este repo — plan backend |
| SP-279 | Controles y cita | Fuera de este repo — plan backend |

## 3. Pasos de implementación

### Paso 0: Rama

```bash
git checkout develop
git pull origin develop
git checkout -b feature/SP-248-frontend
```

Prerrequisito: API de sugerencias y consulta disponible en local o en `develop`.

### Paso 1: Modelos y servicios HTTP

- `RespuestaSugerenciaValoracion`: `nivel_deficiencia`, `nivel_exposicion`, `nivel_consecuencia`, `justificacion`, `requiere_confirmacion`.
- `RespuestaSugerenciaControles`: lista de controles propuestos, cita (`norma`, `articulo`, `texto`), `requiere_confirmacion`.
- `SolicitudConsultaNormativa` / `RespuestaConsultaNormativa`: `pregunta`, `respuesta`, `aviso`.
- Servicios con `environment.apiBaseUrl` y codificación del id. No capturar errores HTTP en el servicio.
- Specs HTTP: URL, método y cuerpo. Ninguna llamada al proveedor externo.

### Paso 2 (SP-280): Confirmar valoración en el formulario

En el diálogo de evaluación del peligro, si el rol puede escribir:

1. Botón «Pedir sugerencia».
2. Mostrar ND, NE, NC y justificación. El auditor puede editar los tres niveles.
3. «Confirmar y guardar» llama al `PUT` actual de evaluación con los valores editados.
4. Cerrar o cancelar **no** llama al `PUT` y no cambia la evaluación en pantalla.
5. Tras el guardado, NP, NR, interpretación y aceptabilidad salen de la respuesta del API.

Mientras no haya peligro persistido, el botón de sugerencia permanece inactivo.

### Paso 3 (SP-280 / SP-279 en UI): Proponer controles

Si ya existe evaluación:

1. «Sugerir controles» pide la propuesta al API.
2. Mostrar tipo, descripción y cita. El auditor puede editar o descartar cada ítem.
3. Guardar usa el `POST` actual de controles, uno por ítem confirmado.
4. Cerrar sin confirmar no crea controles.

### Paso 4 (SP-281): Panel de consulta normativa

- Ruta hija del shell: `path: "consulta-normativa"`, `loadComponent`, antes del wildcard.
- Enlace en la barra lateral con `aria-label` «Consulta normativa».
- Selector de empresa. Sin empresa no hay `POST`.
- Campo de pregunta, botón enviar, respuesta y aviso visible: la consulta es apoyo y no reemplaza la calificación.
- No hay acciones que escriban matriz ni diagnóstico.
- 401 / 403 / 404 / 503 → `app-alerta`.

### Paso 5: Pruebas

- Pedir sugerencia no llama al `PUT` de evaluación.
- Cancelar no llama al `PUT` y el mock de evaluación no cambia.
- Confirmar envía los ND/NE/NC editados y pinta NP/NR del mock de guardado.
- `CONSULTA` no ve «Pedir sugerencia».
- Consulta sin empresa no llama al API.
- Consulta con empresa muestra respuesta y aviso.
- 503 muestra alerta.
- Mantener cobertura del repo ≥ 90 %.

### Paso 6: Verificación

```bash
npm test
npm run test:coverage
ng build
```

Smoke: login, abrir un peligro, pedir sugerencia, cancelar, pedir de nuevo, editar, guardar, comprobar NP/NR del API; abrir el panel, preguntar, ver el aviso.

## 4. Orden de implementación

1. Paso 0 — rama
2. Paso 1 — modelos y servicios
3. Paso 2 — confirmación de valoración
4. Paso 3 — propuesta de controles
5. Paso 4 — panel y navegación
6. Paso 5 — specs
7. Paso 6 — test, cobertura y build

Al empezar cada subtarea: `os-develop SP-248 SP-280` y luego `SP-281`.

## 5. Checklist de pruebas

- [ ] `npm test` sin fallos
- [ ] `npm run test:coverage` ≥ 90 %
- [ ] Cancelar la sugerencia no modifica la evaluación
- [ ] Guardar pinta NP y NR del API
- [ ] `CONSULTA` no pide sugerencias de valoración
- [ ] El panel no escribe matriz ni diagnóstico
- [ ] Sin empresa no hay consulta normativa
- [ ] El navegador no llama al proveedor del modelo

## 6. Referencia de tooling

| Propósito | Comando |
|---|---|
| Build | `ng build` |
| Test | `npm test` |
| Run | `ng serve` |
| Coverage | `npm run test:coverage` |

## 7. Formato de error

El API responde `exito`, `codigo`, `mensaje`, `detalle`. La UI muestra `mensaje` en `app-alerta`. Códigos esperados: 401, 403, 404, 422, 503.

## 8. Dependencias

Ninguna librería nueva. Sin Chart.js. Sin cliente del proveedor en Angular.

## 9. Notas

- El mockup no se porta: ni proxy ni multa.
- La UI de roles es UX; el backend sigue exigiendo el rol escritor en las sugerencias.
- No commitear `.angular/`, `node_modules/` ni `dist/`.

## 10. Checklist de verificación

- [ ] Standalone OnPush, sin `input()` / `output()` de signals
- [ ] HTTP solo en servicios de feature
- [ ] Confirmar es el único camino que guarda ND, NE y NC
- [ ] NP y NR tras guardar coinciden con el JSON del API
- [ ] Ruta y enlace del panel de consulta
- [ ] Specs de cancelar, confirmar, consulta y rol
- [ ] `npm test` en verde y cobertura ≥ 90 %
