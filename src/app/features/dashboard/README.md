# Dashboard (Inicio)

Landing autenticada de SST-Audit Pro. La ruta `/dashboard` es la **pantalla
principal del usuario** (home de producto), se renderiza dentro del
`ShellComponent` y está protegida por `guardAutenticacion`. En la barra
lateral el ítem se etiqueta como **Inicio**.

## Estructura

```text
features/dashboard/
├── paginas/
│   └── pagina-dashboard/
│       └── pagina-dashboard.component.{ts,html,css,spec.ts}
├── componentes/
│   ├── tarjeta-resumen/
│   └── barras-distribucion-riesgos/
├── modelos/
│   ├── fila-actividad-home.model.ts
│   └── resumen-ejecutivo.model.ts
├── servicios/
│   ├── servicio-resumen-home.ts
│   └── servicio-resumen-ejecutivo.ts
└── README.md
```

## Alcance (SP-242)

- Saludo con `nombre_completo` y nombres de `perfiles` desde `ServicioAutenticacion`.
- CTAs de producto: modal onboarding (`ServicioModal`), actualizar resumen
  (`ServicioLoader`), autoevaluación (RBAC, navega a `/diagnostico`).
- `Alerta` informativa + éxito tras refrescar.
- Autoevaluaciones y Planes de mejora leen
  `GET /empresas/{id}/resumen-ejecutivo`. Puntaje 0312 sigue en cumplimiento PHVA.
- Actividad reciente con `TablaComponent` y datos mock (`ServicioResumenHome`).
  «Actualizar resumen» no vuelve a pedir el resumen ejecutivo.
- Accesos rápidos (Diagnóstico → `/diagnostico`) + panel PHVA en vivo
  (`GET cumplimiento-phva` de la última autoevaluación de la empresa).
- Demos técnicas SP-240/SP-241 en accordion **Herramientas de componentes
  (QA)**, cerrado por defecto (fuera del primer viewport).

## Distribución de riesgos (SP-255)

Debajo de las tarjetas, cuatro barras HTML leen `distribucion_riesgos` del mismo
`GET /empresas/{id}/resumen-ejecutivo`. Un nivel en cero sigue visible. No hay
Chart.js ni Recharts. El ancho es el conteo partido por el máximo de los cuatro.

## Irrenunciables (SP-256)

Si el resumen trae 1.1.1 o 1.1.4 en `NO_CUMPLE`, el inicio muestra una alerta y el
enlace «Ver en el diagnóstico» hacia `/diagnostico/{autoevaluacion_id}`. No hay
acción de calificar en esta pantalla.

## Plan de mejora (SP-261)

La tarjeta «Planes de mejora» enlaza a `/planes-mejora/{autoevaluacion_id}` cuando
el resumen trae `autoevaluacion_id`. Sin autoevaluación la tarjeta sigue en «—» y
no enlaza.

El diagnóstico de estándares mínimos vive en `features/diagnostico/` (SP-189 + SP-204).

## Componentes shared usados

`Boton`, `Alerta`, `Tabla`, `Modal`/`ServicioModal`, `Tooltip`,
`FormularioDinamico` (solo QA), `ServicioLoader`.

## Diseño

Referencia visual: mockup
[sst-audit-pro-mckp](https://github.com/ingjohnaragon-crypto/sst-audit-pro-mckp)
(shell + DashboardView). Tokens `--sst-*`, Tailwind, Inter.

## Permisos

La ruta exige `inicio.ver`. `Nueva autoevaluación` requiere `diagnostico.crear`.
El reporte ejecutivo requiere `inicio.descargar`. Autoevaluaciones y PHVA solo
se cargan con `diagnostico.ver`.
