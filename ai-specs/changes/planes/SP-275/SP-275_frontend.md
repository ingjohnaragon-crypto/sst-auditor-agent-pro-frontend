# Plan de implementación frontend: SP-275 Crear pantalla de indicadores y metas

## 1. Resumen

Subtarea de la épica **SP-247** en `sst-auditor-agent-pro-frontend`. Entrega la pantalla de indicadores de accidentalidad: selector de empresa, formulario del período, resultado contra la meta e histórico.

El cliente **no** calcula `tasa_frecuencia` ni `tasa_severidad`, **no** aplica el factor 240000 y **no** proyecta el valor anual. Pinta lo que devuelve el API y distingue meta `MINIMIZAR` de meta `MAXIMIZAR`.

**Dependencia:** el API de SP-247 ya está en el backend (`feature/SP-247-backend` / PR #44):

| Método | Ruta | Uso |
|---|---|---|
| `POST` | `/api/v1/empresas/{empresa_id}/indicadores/calcular` | Calcula sin persistir |
| `POST` | `/api/v1/empresas/{empresa_id}/indicadores` | Guarda el período (201) |
| `GET` | `/api/v1/empresas/{empresa_id}/indicadores` | Histórico cronológico |

Escritura: `ADMINISTRADOR` y `AUDITOR_SST`. Lectura: cualquier rol autenticado, incluido `CONSULTA`.

**Fuera de alcance:** cambios de backend, fórmulas de dominio, catálogo 3.3.x del mockup como motor de cálculo, R2.

Stack activo: `frontend-angular` (Angular 17+, standalone).

## Estimación de puntos de historia

<!-- STORY_POINTS:5 -->
- **HU total**: 5 (Fibonacci: 1, 2, 3, 5, 8, 13)
- **Justificación**: Confirma los 5 de Jira. Pantalla nueva (ruta, nav, formulario tipado, servicio HTTP, RBAC de UI, histórico y specs de cálculo, guardado y error). El API ya existe; el esfuerzo está en Angular y en no recalcular tasas.
- **Subtareas**: ninguna. SP-275 es la subtarea de pantalla.
<!-- /STORY_POINTS -->

## 2. Contexto de arquitectura

- Stack activo: `frontend-angular`
- Repo: `sst-auditor-agent-pro-frontend`
- Prefijo API: `{environment.apiBaseUrl}/empresas/{id}/indicadores` (`apiBaseUrl` ya incluye `/api/v1`)
- Auth: interceptor Bearer existente
- Empresa: `ServicioEmpresas.listar()` y `app-selector-empresa` (`@Input` / `@Output`, sin `input()` de signals)
- Errores: `mensajeErrorHttp` + `<app-alerta tipo="error">`
- Escritura en UI: `ROLES_ESCRITURA_SST` (`ADMINISTRADOR`, `AUDITOR_SST`). `CONSULTA` ve histórico y resultado, sin botones de calcular ni guardar
- Decimales del API: tratarlos como `string | number` y mostrarlos tal cual; no reconstruir la tasa en el cliente
- Componentes: OnPush, `templateUrl` + `styleUrls`, una carpeta por componente

Contrato de entrada (`POST` calcular; el guardado añade `anio` y `mes`):

- `numero_accidentes`, `dias_incapacidad`, `dias_cargados` ≥ 0
- `horas_trabajadas` > 0
- `periodos_transcurridos` > 0 y ≤ `periodos_totales` (default 12)
- `meta_frecuencia`, `meta_severidad` ≥ 0
- `sentido_frecuencia`, `sentido_severidad`: `MINIMIZAR` | `MAXIMIZAR`

Contrato de salida (cálculo): `tasa_frecuencia`, `tasa_severidad`, `frecuencia_proyectada`, `severidad_proyectada`, y por tasa `frecuencia` / `severidad` con `meta`, `sentido`, `cumplida`, `desviacion_absoluta`, `desviacion_porcentual` (nula si la meta es 0).

El período guardado añade `id`, `empresa_id`, `anio`, `mes`, las entradas y las fechas.

| Capa | Archivos previstos |
|---|---|
| Modelos | `src/app/features/indicadores/modelos/` |
| Servicio | `src/app/features/indicadores/servicios/servicio-indicadores.ts` (+ spec) |
| Página | `src/app/features/indicadores/paginas/pagina-indicadores/` (ts, html, css, spec) |
| Componentes | resultado contra meta e histórico, cada uno en su carpeta |
| Rutas / nav | `app.routes.ts`, `barra-lateral.component.html` y su spec |
| Docs | nota breve en un README de la feature si el repo documenta features así |

### Mapeo de subtareas

No hay subtareas — plan derivado directamente de la HU.

## 3. Pasos de implementación

### Paso 0: Crear la rama

```bash
git checkout develop
git pull origin develop
git checkout -b feature/SP-275-frontend
```

Prerrequisito: backend con los tres endpoints de indicadores disponible (local o `develop` tras el merge de SP-247).

### Paso 1: Modelos tipados

Crear interfaces alineadas al API, sin lógica de tasa:

- `SentidoMeta = 'MINIMIZAR' | 'MAXIMIZAR'`
- `SolicitudCalcularIndicadores`
- `SolicitudGuardarPeriodoIndicador` (extiende el cálculo con `anio` y `mes`)
- `ComparacionMeta`
- `RespuestaIndicadores`
- `RespuestaPeriodoIndicador`

Exportar desde `modelos/index.ts`.

### Paso 2: Servicio HTTP

`ServicioIndicadores` con `HttpClient` y `codificarIdRuta`:

```ts
calcular(empresaId: string, solicitud: SolicitudCalcularIndicadores): Observable<RespuestaIndicadores>
guardar(empresaId: string, solicitud: SolicitudGuardarPeriodoIndicador): Observable<RespuestaPeriodoIndicador>
listar(empresaId: string): Observable<RespuestaPeriodoIndicador[]>
```

No capturar errores HTTP en el servicio. No enviar tasas, proyecciones ni el factor.

Spec con `HttpClientTestingModule` / `provideHttpClientTesting`: las tres llamadas, URL y cuerpo.

### Paso 3: Página y componentes

`PaginaIndicadoresComponent` (smart, OnPush):

1. Carga empresas. Si hay una, la selecciona.
2. Sin `empresaSeleccionadaId` **no** llama al API de indicadores.
3. Al cambiar de empresa, limpia resultado y error, y carga `GET` del histórico.
4. Formulario `FormGroup` tipado: año, mes, accidentes, días de incapacidad, días cargados, horas, períodos transcurridos, períodos totales (12), meta y sentido de frecuencia, meta y sentido de severidad.
5. **Calcular**: `POST .../calcular`. Pinta `tasa_frecuencia` y `tasa_severidad` como llegan.
6. **Guardar período**: `POST .../indicadores`. Tras 201, refresca el histórico. Ante 409 muestra el `mensaje` del API y **no** añade otra fila.
7. 401 / 403 / 409 / 422 → `app-alerta` con `mensajeErrorHttp`.
8. `CONSULTA`: oculta Calcular y Guardar; sí lista el histórico.

Componentes presentacionales (solo `@Input` / `@Output`):

- Resultado: tasas, proyectados, sentido y `cumplida`. Textos: minimizar = cumplir si el proyectado no supera la meta; maximizar = cumplir si el proyectado alcanza o supera la meta.
- Histórico: filas por año y mes, en el orden que devuelve el API.

Reutilizar `app-selector-empresa`, `app-alerta` y `app-boton`. Estilos con tokens `--sst-*` y clases `sst-*`.

### Paso 4: Ruta y navegación

- Ruta hija del shell: `path: "indicadores"`, `loadComponent` de la página. El shell ya exige `guardAutenticacion`.
- Enlace en `barra-lateral` con `aria-label` «Indicadores».
- Actualizar el spec de la barra: la ruta de prueba y el enlace nuevo.

### Paso 5: Pruebas

Specs de página (servicio mockeado, AAA):

- Sin empresa no llama a calcular, guardar ni listar.
- Calcular muestra las tasas del mock, sin transformarlas.
- Distingue `MINIMIZAR` y `MAXIMIZAR` y el flag `cumplida`.
- Guardar 201 refresca el histórico.
- Guardar 409 muestra el mensaje y deja el histórico igual.
- 422 y 403 muestran `app-alerta`.
- `CONSULTA` no ve las acciones de escritura.

Mantener cobertura del repo ≥ 90 %.

### Paso 6: Verificación

```bash
npm test
npm run test:coverage
ng build
```

Smoke manual: login, elegir empresa, calcular, guardar, duplicar el mismo mes, entrar como `CONSULTA`.

## 4. Orden de implementación

1. Paso 0 — rama
2. Paso 1 — modelos
3. Paso 2 — servicio y spec HTTP
4. Paso 3 — página, componentes y formulario
5. Paso 4 — ruta y barra lateral
6. Paso 5 — specs de UI y errores
7. Paso 6 — `npm test`, cobertura y build

## 5. Checklist de pruebas

- [ ] `npm test` sin fallos
- [ ] `npm run test:coverage` ≥ 90 %
- [ ] Calcular no persiste (el histórico no cambia)
- [ ] Guardar duplicado muestra 409 y no crea otra fila
- [ ] Sin empresa no hay llamada al API de indicadores
- [ ] `CONSULTA` lista y no escribe
- [ ] Las tasas en pantalla coinciden con el JSON del API

## 6. Referencia de tooling

| Propósito | Comando |
|---|---|
| Build | `ng build` |
| Test | `npm test` |
| Run | `ng serve` |
| Coverage | `npm run test:coverage` |

## 7. Formato de error

El API responde el contrato único:

```json
{
  "exito": false,
  "codigo": "PERIODO_INDICADOR_DUPLICADO",
  "mensaje": "Ya existe un período de indicadores para esa empresa",
  "detalle": null
}
```

Códigos esperados en esta pantalla: `TOKEN_INVALIDO` 401, `ACCESO_DENEGADO` 403, `EMPRESA_NO_ENCONTRADA` 404, `PERIODO_INDICADOR_DUPLICADO` 409, `ERROR_VALIDACION` o `VALOR_ESTADISTICO_INVALIDO` 422.

## 8. Dependencias

Ninguna librería nueva. No agregar Chart.js ni Recharts. Si se muestra una comparación visual, usar barras HTML/CSS.

## 9. Notas

- El mockup no es fuente de las fórmulas. Sirve solo como referencia visual si aparece una pantalla de indicadores.
- `periodos_totales` por defecto 12, igual que el API.
- La UI de roles es solo UX; el backend sigue exigiendo `requerir_rol_escritor` en los POST.
- No commitear `.angular/`, `node_modules/` ni `dist/`.

## 10. Checklist de verificación

- [ ] Página standalone OnPush, sin `input()` / `output()` de signals
- [ ] Formulario tipado; el servicio es el único que habla con HTTP
- [ ] El cliente no recalcula frecuencia, severidad ni proyección
- [ ] Se distinguen `MINIMIZAR`, `MAXIMIZAR` y `cumplida`
- [ ] Ruta `/indicadores` y enlace en la barra lateral
- [ ] Specs de cálculo, guardado, 409 y ausencia de empresa
- [ ] `npm test` en verde y cobertura ≥ 90 %
