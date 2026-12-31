/** Códigos de permiso usados en rutas, menú y acciones de la UI. */

export const INICIO_VER = 'inicio.ver';
export const INICIO_DESCARGAR = 'inicio.descargar';

export const DIAGNOSTICO_VER = 'diagnostico.ver';
export const DIAGNOSTICO_CREAR = 'diagnostico.crear';
export const DIAGNOSTICO_EDITAR = 'diagnostico.editar';
export const DIAGNOSTICO_FINALIZAR = 'diagnostico.finalizar';
export const DIAGNOSTICO_DESCARGAR = 'diagnostico.descargar';

export const EVIDENCIAS_VER = 'evidencias.ver';
export const EVIDENCIAS_CREAR = 'evidencias.crear';
export const EVIDENCIAS_ELIMINAR = 'evidencias.eliminar';
export const EVIDENCIAS_DESCARGAR = 'evidencias.descargar';

export const PLANES_MEJORA_VER = 'planes_mejora.ver';
export const PLANES_MEJORA_CREAR = 'planes_mejora.crear';
export const PLANES_MEJORA_EDITAR = 'planes_mejora.editar';
export const PLANES_MEJORA_ELIMINAR = 'planes_mejora.eliminar';

export const MATRIZ_RIESGOS_VER = 'matriz_riesgos.ver';
export const MATRIZ_RIESGOS_CREAR = 'matriz_riesgos.crear';
export const MATRIZ_RIESGOS_EDITAR = 'matriz_riesgos.editar';
export const MATRIZ_RIESGOS_ELIMINAR = 'matriz_riesgos.eliminar';

export const ARCHIVOS_VER = 'archivos.ver';
export const ARCHIVOS_CREAR = 'archivos.crear';
export const ARCHIVOS_ELIMINAR = 'archivos.eliminar';
export const ARCHIVOS_DESCARGAR = 'archivos.descargar';

export const DOCUMENTOS_VER = 'documentos.ver';
export const DOCUMENTOS_EDITAR = 'documentos.editar';
export const DOCUMENTOS_DESCARGAR = 'documentos.descargar';

export const INDICADORES_VER = 'indicadores.ver';
export const INDICADORES_CREAR = 'indicadores.crear';

export const CONSULTA_NORMATIVA_VER = 'consulta_normativa.ver';

export const PARAMETRICAS_VER = 'parametricas.ver';
export const PARAMETRICAS_PUBLICAR = 'parametricas.publicar';

export const ACCESOS_ADMINISTRAR = 'accesos.administrar';

export interface EnlaceMenu {
  ruta: string;
  etiqueta: string;
  aria: string;
  permiso: string;
  icono: string;
}

export const ENLACES_MENU: readonly EnlaceMenu[] = [
  {
    ruta: '/dashboard',
    etiqueta: 'Inicio',
    aria: 'Inicio',
    permiso: INICIO_VER,
    icono: 'phosphorHouse',
  },
  {
    ruta: '/matriz-riesgos',
    etiqueta: 'Matriz de riesgos',
    aria: 'Matriz de riesgos',
    permiso: MATRIZ_RIESGOS_VER,
    icono: 'phosphorWarning',
  },
  {
    ruta: '/diagnostico',
    etiqueta: 'Diagnóstico',
    aria: 'Diagnóstico',
    permiso: DIAGNOSTICO_VER,
    icono: 'phosphorFirstAidKit',
  },
  {
    ruta: '/archivos',
    etiqueta: 'Archivos',
    aria: 'Archivos',
    permiso: ARCHIVOS_VER,
    icono: 'phosphorFolderOpen',
  },
  {
    ruta: '/documentos',
    etiqueta: 'Documentos',
    aria: 'Documentos PHVA',
    permiso: DOCUMENTOS_VER,
    icono: 'phosphorBooks',
  },
  {
    ruta: '/indicadores',
    etiqueta: 'Indicadores',
    aria: 'Indicadores',
    permiso: INDICADORES_VER,
    icono: 'phosphorChartLineUp',
  },
  {
    ruta: '/consulta-normativa',
    etiqueta: 'Consulta',
    aria: 'Consulta normativa',
    permiso: CONSULTA_NORMATIVA_VER,
    icono: 'phosphorBookOpenText',
  },
  {
    ruta: '/parametricas',
    etiqueta: 'Paramétricas',
    aria: 'Paramétricas',
    permiso: PARAMETRICAS_VER,
    icono: 'phosphorSlidersHorizontal',
  },
  {
    ruta: '/accesos',
    etiqueta: 'Accesos',
    aria: 'Accesos',
    permiso: ACCESOS_ADMINISTRAR,
    icono: 'phosphorUsersThree',
  },
];
