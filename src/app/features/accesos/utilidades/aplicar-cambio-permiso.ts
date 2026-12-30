import type { FuncionalidadAcceso } from '../modelos';

function codigosReservados(funcionalidades: readonly FuncionalidadAcceso[]): Set<string> {
  return new Set(
    funcionalidades.flatMap((funcionalidad) =>
      funcionalidad.permisos.filter((permiso) => permiso.reservado).map((permiso) => permiso.codigo)
    )
  );
}

/**
 * Aplica el marcado de la matriz: una acción exige `ver` y desmarcar `ver`
 * limpia la fila. Los permisos reservados se muestran y no se envían.
 */
export function aplicarCambioPermiso(
  actuales: readonly string[],
  codigo: string,
  marcado: boolean,
  funcionalidades: readonly FuncionalidadAcceso[]
): string[] {
  const reservados = codigosReservados(funcionalidades);
  const conjunto = new Set(actuales.filter((item) => !reservados.has(item)));
  if (reservados.has(codigo)) {
    return [...conjunto];
  }

  const separador = codigo.indexOf('.');
  if (separador <= 0) {
    return [...conjunto];
  }
  const funcionalidad = codigo.slice(0, separador);
  const accion = codigo.slice(separador + 1);
  const permisoVer = `${funcionalidad}.ver`;

  if (marcado) {
    conjunto.add(codigo);
    if (accion !== 'ver') {
      conjunto.add(permisoVer);
    }
  } else if (accion === 'ver') {
    for (const item of [...conjunto]) {
      if (item.startsWith(`${funcionalidad}.`)) {
        conjunto.delete(item);
      }
    }
  } else {
    conjunto.delete(codigo);
  }

  return [...conjunto];
}

export function accionesVisibles(funcionalidades: readonly FuncionalidadAcceso[]): string[] {
  const acciones = new Set<string>();
  for (const funcionalidad of funcionalidades) {
    for (const permiso of funcionalidad.permisos) {
      acciones.add(permiso.accion);
    }
  }
  const ordenadas = [...acciones];
  ordenadas.sort((a, b) => {
    if (a === 'ver') {
      return -1;
    }
    if (b === 'ver') {
      return 1;
    }
    return a.localeCompare(b, 'es');
  });
  return ordenadas;
}
