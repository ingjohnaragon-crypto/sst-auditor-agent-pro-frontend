import type { FuncionalidadAcceso } from '../modelos';
import { accionesVisibles, aplicarCambioPermiso } from './aplicar-cambio-permiso';

const catalogo: FuncionalidadAcceso[] = [
  {
    codigo: 'diagnostico',
    nombre: 'Diagnóstico',
    permisos: [
      { codigo: 'diagnostico.ver', accion: 'ver', reservado: false },
      { codigo: 'diagnostico.editar', accion: 'editar', reservado: false },
    ],
  },
  {
    codigo: 'accesos',
    nombre: 'Accesos',
    permisos: [{ codigo: 'accesos.administrar', accion: 'administrar', reservado: true }],
  },
];

describe('aplicarCambioPermiso', () => {
  it('should marcar ver al marcar una accion', () => {
    expect(aplicarCambioPermiso([], 'diagnostico.editar', true, catalogo)).toEqual(
      expect.arrayContaining(['diagnostico.editar', 'diagnostico.ver'])
    );
  });

  it('should limpiar la fila al desmarcar ver', () => {
    expect(
      aplicarCambioPermiso(
        ['diagnostico.ver', 'diagnostico.editar'],
        'diagnostico.ver',
        false,
        catalogo
      )
    ).toEqual([]);
  });

  it('should no enviar permisos reservados', () => {
    expect(
      aplicarCambioPermiso(['accesos.administrar'], 'accesos.administrar', true, catalogo)
    ).toEqual([]);
  });

  it('should incluir la accion reservada en las columnas', () => {
    expect(accionesVisibles(catalogo)).toEqual(['ver', 'administrar', 'editar']);
  });

  it('should desmarcar solo la accion y ignorar codigos invalidos', () => {
    expect(
      aplicarCambioPermiso(['diagnostico.ver', 'diagnostico.editar'], 'diagnostico.editar', false, catalogo)
    ).toEqual(['diagnostico.ver']);
    expect(aplicarCambioPermiso(['diagnostico.ver'], 'invalido', true, catalogo)).toEqual([
      'diagnostico.ver',
    ]);
  });
});
