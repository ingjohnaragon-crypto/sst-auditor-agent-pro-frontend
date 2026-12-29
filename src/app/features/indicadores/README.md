# Feature: indicadores de accidentalidad

Pantalla de captura del período, resultado contra la meta e histórico (SP-275 / épica SP-247).

## API

- `POST /empresas/{id}/indicadores/calcular`
- `POST /empresas/{id}/indicadores`
- `GET /empresas/{id}/indicadores`

El cliente **no** calcula `tasa_frecuencia` ni `tasa_severidad` y **no** aplica el factor 240000. Muestra los valores que devuelve el API.

## RBAC

- `CONSULTA`: ver histórico y resultado. El formulario permanece deshabilitado.
- `ADMINISTRADOR` / `AUDITOR_SST`: calcular y guardar el período.
- Sin empresa seleccionada, los campos y los botones de escritura quedan inactivos.
- Si el formulario es inválido (por ejemplo, horas trabajadas en 0), Calcular muestra el motivo y no llama al API.

## Ruta

`/indicadores` (shell autenticado).
