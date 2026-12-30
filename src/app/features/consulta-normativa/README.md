# Consulta normativa

Panel autenticado en `/consulta-normativa`. Permite preguntar sobre el Decreto
1072 de 2015 y la Resolución 0312 de 2019.

## Contrato

- `POST /empresas/{id}/consultas-normativas` con `{ "pregunta": "..." }`
- Respuesta: `{ "respuesta": "...", "aviso": "..." }`

El aviso indica que la consulta es apoyo y no reemplaza la calificación ni la
valoración del riesgo.

## Reglas

- Sin empresa seleccionada no hay llamada al API.
- Cualquier rol autenticado, incluido `CONSULTA`, puede consultar.
- El panel no escribe matriz ni diagnóstico.
- El navegador no llama al proveedor del modelo ni recibe su clave.
