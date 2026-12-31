import type { RolUsuario, UsuarioAutenticado } from '../modelos/usuario-autenticado';

export const PERMISOS_CONSULTA: readonly string[] = [
  'inicio.ver',
  'inicio.descargar',
  'diagnostico.ver',
  'diagnostico.descargar',
  'evidencias.ver',
  'planes_mejora.ver',
  'matriz_riesgos.ver',
  'archivos.ver',
  'archivos.descargar',
  'documentos.ver',
  'documentos.descargar',
  'indicadores.ver',
  'consulta_normativa.ver',
];

export const PERMISOS_ESCRITURA: readonly string[] = [
  ...PERMISOS_CONSULTA,
  'diagnostico.crear',
  'diagnostico.editar',
  'diagnostico.finalizar',
  'evidencias.crear',
  'evidencias.eliminar',
  'evidencias.descargar',
  'planes_mejora.crear',
  'planes_mejora.editar',
  'planes_mejora.eliminar',
  'matriz_riesgos.crear',
  'matriz_riesgos.editar',
  'matriz_riesgos.eliminar',
  'archivos.crear',
  'archivos.eliminar',
  'documentos.editar',
  'indicadores.crear',
  'empresas.crear',
];

export function usuarioPrueba(
  rol: RolUsuario | null = 'AUDITOR_SST',
  permisos: readonly string[] = rol === 'CONSULTA' ? PERMISOS_CONSULTA : PERMISOS_ESCRITURA,
): UsuarioAutenticado {
  return {
    id: 'usuario-1',
    nombre_completo: 'Ana Auditora',
    correo: 'ana@empresa.com',
    rol,
    perfiles:
      rol === null
        ? []
        : [{ id: 'perfil-1', codigo: rol, nombre: rol === 'CONSULTA' ? 'Consulta' : 'Auditor SST' }],
    permisos: [...permisos],
  };
}
