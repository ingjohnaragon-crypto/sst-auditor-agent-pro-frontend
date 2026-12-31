import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';

import { ServicioAutenticacion } from './servicio-autenticacion';

/**
 * Guard de permisos vía `route.data.permiso` o `route.data.permisos`.
 * Control de UX: la autorización real la impone el backend.
 */
export const guardPermiso: CanActivateFn = (route, state) => {
  const autenticacion = inject(ServicioAutenticacion);
  const router = inject(Router);

  const irALogin = () =>
    router.createUrlTree(['/login'], {
      queryParams: { returnUrl: state.url },
    });

  const decidir = () => {
    if (!autenticacion.estaAutenticado() || autenticacion.usuarioActual() === null) {
      return irALogin();
    }

    const permiso = route.data['permiso'] as string | undefined;
    const permisos = (route.data['permisos'] ?? []) as string[];
    const requeridos = permiso ? [permiso, ...permisos] : permisos;

    if (requeridos.length > 0 && requeridos.every((codigo) => autenticacion.tienePermiso(codigo))) {
      return true;
    }

    return router.createUrlTree(['/acceso-denegado']);
  };

  if (!autenticacion.estaAutenticado()) {
    return irALogin();
  }

  return autenticacion.esperarHidratacion().pipe(map(() => decidir()));
};
