# Feature: paramétricas normativas

Pantalla para consultar y publicar vigencias de GTC 45, Resolución 0312 e indicadores (SP-300 / épica SP-251).

## API

- `GET /parametricas`
- `GET /parametricas/{codigo}`
- `GET /parametricas/{codigo}/vigencias`
- `GET /parametricas/{codigo}/impacto`
- `POST /parametricas/{codigo}/vigencias`

El cliente no autoriza y no recalcula NP, NR ni el puntaje de la Resolución 0312. El API responde 403 si falta el permiso.

## Permisos

- Ruta `/parametricas` y enlace de la barra lateral: `parametricas.ver`.
- Formulario de publicación: `parametricas.publicar`.
- Con `ver` y sin `publicar` se consulta el valor en solo lectura.

## Comportamiento

- El listado agrupa por norma y muestra nombre, código y fechas de la vigencia activa.
- El detalle usa el nombre como título y el código como subtítulo. Muestra el JSON de la vigencia activa y el historial. No hay edición de una vigencia publicada.
- Antes de publicar se consulta el impacto y se confirma con `ServicioModal`.
- Los errores 409 y 422 muestran el `mensaje` del API.

## Ruta

`/parametricas` y `/parametricas/:codigo` (shell autenticado).
