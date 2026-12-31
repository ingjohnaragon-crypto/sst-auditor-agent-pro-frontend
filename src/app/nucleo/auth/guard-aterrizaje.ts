import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map } from 'rxjs';

import { ENLACES_MENU } from './constantes-permisos';
import { ServicioAutenticacion } from './servicio-autenticacion';

/** Envía `/` al primer módulo permitido o a `/acceso-denegado`. */
export const guardAterrizaje: CanActivateFn = () => {
  const autenticacion = inject(ServicioAutenticacion);
  const router = inject(Router);

  const decidir = () => {
    const primero = ENLACES_MENU.find((enlace) => autenticacion.tienePermiso(enlace.permiso));
    return router.createUrlTree([primero?.ruta ?? '/acceso-denegado']);
  };

  if (!autenticacion.estaAutenticado()) {
    return router.createUrlTree(['/login']);
  }

  return autenticacion.esperarHidratacion().pipe(map(() => decidir()));
};
