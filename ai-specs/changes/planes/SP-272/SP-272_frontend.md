# Plan de implementación frontend: SP-272 Descargar los reportes desde Angular

## 1. Resumen

Subtarea de la épica **SP-246** en `sst-auditor-agent-pro-frontend`. Añade tres acciones de descarga PDF generados por el API (reportlab, sin R2):

1. **Evaluación inicial** en el detalle del diagnóstico (`PaginaDetalleDiagnostico`).
2. **Reporte ejecutivo** en el dashboard/inicio (`PaginaDashboard`).
3. **Acta COPASST** en el gestor documental (`PaginaDocumentos`).

El cliente pide el binario con Bearer + `responseType: 'blob'` (idealmente `observe: 'response'` para leer `Content-Disposition`), dispara la descarga con `dispararDescargaBlob` y ante 401/403 muestra `app-alerta` vía `mensajeErrorHttp`. **No** recalcula 0312/GTC 45 ni firma URLs de R2.

**Dependencia:** endpoints backend SP-269/270/271 ya en `feature/SP-246-backend` / merge a `develop`:

| Método | Ruta |
|---|---|
| `GET` | `/api/v1/autoevaluaciones/{id}/reporte-evaluacion-inicial` |
| `GET` | `/api/v1/empresas/{id}/reporte-ejecutivo` |
| `GET` | `/api/v1/empresas/{id}/acta-copasst` |

**Fuera de alcance:** cambios de backend, generación PDF, política LLM, multa.

> Nota: Jira no resolvió DNS al generar este plan; fuente = enrich SP-246 + código local frontend.

Stack activo: `frontend-angular` (Angular 17+, standalone).

## Estimación de puntos de historia

<!-- STORY_POINTS:5 -->
- **HU total**: 5 (Fibonacci: 1, 2, 3, 5, 8, 13)
- **Justificación**: Confirma los 5 del enrich. Tres puntos de UI + servicio(s) blob + parseo de filename + manejo de error compartido + specs. Reutiliza patrones de SP-286/SP-267.
- **Subtareas**: ninguna (SP-272 es la subtarea de pantalla).
<!-- /STORY_POINTS -->

## 2. Contexto de arquitectura

- Stack activo: `frontend-angular`
- Repo: `sst-auditor-agent-pro-frontend`
- Auth: interceptor Bearer existente (igual que documentos/archivos).
- Descarga: `dispararDescargaBlob` en `src/app/features/archivos/utilidades/formato-archivo.ts` (ya usado por documentos).
- Errores: `mensajeErrorHttp` + `<app-alerta tipo="error">` (las tres páginas destino ya tienen el patrón).
- Component API: solo `@Input()` / `@Output()` (sin signal inputs).
- Filename: hoy documentos usa `nombre_original` del JSON; para reportes el nombre viene del header. Usar `HttpClient.get(..., { responseType: 'blob', observe: 'response' })` y un helper `nombreDesdeContentDisposition(header, fallback)`.

| Capa | Archivos previstos |
|---|---|
| Servicio reportes | `src/app/features/reportes/` (o métodos en servicios existentes de diagnóstico/dashboard/documentos) |
| Utilidad filename | p. ej. `shared/utilidades/descarga-http.ts` o junto a `formato-archivo` |
| Diagnóstico | `pagina-detalle-diagnostico.component.ts/html` (+ spec) |
| Dashboard | `pagina-dashboard.component.ts/html` (+ spec) |
| Documentos | `pagina-documentos.component.ts/html` (+ spec) — CTA aparte, no por `tipoId` |
| Tests | specs de servicio + páginas |

### Mapeo de subtareas

No hay subtareas: el plan sale directamente de SP-272.

## 3. Pasos de implementación

### Paso 0: Crear la rama

```bash
git checkout develop
git pull origin develop
git checkout -b feature/SP-272-frontend
```

Prerrequisito: backend con los tres GET PDF disponibles (local o `develop` tras merge de SP-246).

### Paso 1: Helper de descarga HTTP

- Extender o crear utilidad:

```ts
export function nombreDesdeContentDisposition(
  header: string | null,
  fallback: string,
): string { /* filename="..." o filename*=UTF-8''... */ }
```

- Opcional: wrapper `descargarBlobConNombre(obs$)` que mapee `HttpResponse<Blob>` → `{ blob, nombre }`.
- Spec unitario del parseo (comillas, fallback, `filename*`).

### Paso 2: Servicio(s) HTTP

Preferencia: un `ServicioReportesPdf` en `features/reportes/servicios/` con tres métodos que devuelvan `Observable<{ blob: Blob; nombre: string }>`:

- `descargarEvaluacionInicial(autoevaluacionId: string)`
- `descargarReporteEjecutivo(empresaId: string)`
- `descargarActaCopasst(empresaId: string)`

Rutas relativas al `apiBaseUrl` (sin duplicar `/api/v1` si el environment ya lo incluye — seguir el mismo estilo que `ServicioDocumentosEmpresa` / `ServicioResumenEjecutivo`).

Spec HttpClientTesting: `responseType === 'blob'`, header `Content-Disposition` → nombre esperado.

Alternativa aceptable: métodos en los servicios de cada feature; el plan recomienda un solo servicio para no duplicar parseo.

### Paso 3: Detalle diagnóstico — evaluación inicial

- Archivo: `src/app/features/diagnostico/paginas/pagina-detalle-diagnostico/`
- Botón visible cuando hay `autoevaluacionId` (y preferible si ya finalizó; si el API responde 409, mostrar alerta).
- Flujo: click → loading → `descargarEvaluacionInicial` → `dispararDescargaBlob` → error → `mensajeError`.
- Spec: happy path + error 403 muestra mensaje.

### Paso 4: Dashboard — reporte ejecutivo

- Archivo: `src/app/features/dashboard/paginas/pagina-dashboard/`
- CTA junto a “Actualizar resumen” / acciones del header.
- Requiere `empresaId` del selector/contexto actual del dashboard (mismo que el resumen).
- Spec: llama al servicio con el id de empresa; 401/403 → alerta.

### Paso 5: Documentos — acta COPASST

- Archivo: `src/app/features/documentos/paginas/pagina-documentos/`
- Botón de toolbar (no reutilizar `descargar(tipoId)` del catálogo PHVA).
- Solo con empresa seleccionada; deshabilitar si no hay empresa.
- Spec: emite descarga con nombre del header; pendiente/sin empresa no llama API.

### Paso 6: Cobertura y lint

```bash
npm test
# o npm run test:coverage según el repo
```

Asegurar umbral de branches del CI (p. ej. ≥ 90 % global) con specs enfocados en ramas de error/loading.

## 4. Orden de implementación

1. Paso 0 — rama desde `develop`
2. Paso 1 — helper Content-Disposition
3. Paso 2 — `ServicioReportesPdf` + spec
4. Paso 3 — diagnóstico
5. Paso 4 — dashboard
6. Paso 5 — documentos / acta
7. Paso 6 — tests / cobertura

## 5. Lista de verificación de pruebas

- [ ] Evaluación inicial descarga PDF con nombre del API (o fallback estable)
- [ ] Reporte ejecutivo descarga con empresa seleccionada
- [ ] Acta COPASST desde gestor documental
- [ ] 401/403 → `app-alerta`, sin fallo mudo
- [ ] 409 evaluación no finalizada → mensaje visible
- [ ] Sin empresa / sin autoevaluación → botón deshabilitado o no-op
- [ ] No aparece lógica de R2 ni recálculo de puntajes en el cliente
- [ ] `npm test` / cobertura de branches OK para CI

## 6. Referencia de herramientas

| Propósito | Comando |
|---|---|
| Build | `ng build` |
| Test | `npm test` |
| Coverage | `npm run test:coverage` |
| Lint | según `package.json` del repo |

## 7. Formato de error UI

Usar el helper existente (mismo texto que archivos/documentos):

- HTTP 401 / 403 → mensaje de permisos/sesión vía `mensajeErrorHttp`
- Otros → mensaje genérico o `error.error.mensaje` si el interceptor convierte blob-error a JSON (si el API devuelve JSON de error con `responseType: 'blob'`, puede hacer falta parsear el blob como texto/JSON — **cubrir este caso** en el servicio o en el `error` del subscribe, igual que se haga en documentos si ya existe).

## 8. Dependencias

Ninguna librería npm nueva. Reutilizar `HttpClient`, `dispararDescargaBlob`, `app-alerta`, `app-boton`.

## 9. Notas

- El enrich pide “nombre que envía el API”: implementar parseo de `Content-Disposition`; fallback `evaluacion-inicial.pdf` / `reporte-ejecutivo.pdf` / `acta-copasst.pdf`.
- Distinguir acta COPASST (plantilla generada) de un posible tipo PHVA “Actas de COPASST” cargado por el usuario en el catálogo: son flujos distintos.
- Tras merge de SP-246 backend, verificar CORS y auth en smoke manual con `iniciar-aplicacion.bat`.

## 10. Lista de verificación de la implementación

- [ ] Helper filename + specs
- [ ] Servicio blob de los tres endpoints
- [ ] Botón en detalle diagnóstico
- [ ] Botón en dashboard
- [ ] Botón acta en documentos
- [ ] Errores con alerta compartida
- [ ] Tests verdes / cobertura CI
