import { TestBed } from '@angular/core/testing';
import {
  provideRouter,
  Router,
  ActivatedRouteSnapshot,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { signal } from '@angular/core';
import { Observable, firstValueFrom, isObservable, of } from 'rxjs';

import { guardPermiso } from './guard-permiso';
import { ServicioAutenticacion } from './servicio-autenticacion';
import type { UsuarioAutenticado } from './modelos/usuario-autenticado';
import { usuarioPrueba } from './pruebas/usuario-prueba';

describe('guardPermiso', () => {
  let usuarioSignal: ReturnType<typeof signal<UsuarioAutenticado | null>>;
  let estaAutenticado: jest.Mock;
  let esperarHidratacion: jest.Mock;

  beforeEach(() => {
    usuarioSignal = signal<UsuarioAutenticado | null>(null);
    estaAutenticado = jest.fn();
    esperarHidratacion = jest.fn(() => of(usuarioSignal()));

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: ServicioAutenticacion,
          useValue: {
            estaAutenticado,
            esperarHidratacion,
            usuarioActual: usuarioSignal.asReadonly(),
            tienePermiso: (codigo: string) => usuarioSignal()?.permisos.includes(codigo) ?? false,
          },
        },
      ],
    });
  });

  function ejecutar(data: Record<string, unknown>, url = '/diagnostico') {
    const route = { data } as unknown as ActivatedRouteSnapshot;
    const state = { url } as RouterStateSnapshot;
    return TestBed.runInInjectionContext(() => guardPermiso(route, state));
  }

  async function resolver(resultado: ReturnType<typeof ejecutar>): Promise<boolean | UrlTree> {
    if (isObservable(resultado)) {
      return firstValueFrom(resultado as Observable<boolean | UrlTree>);
    }
    return resultado as boolean | UrlTree;
  }

  it('should permitir si la sesion tiene el permiso', async () => {
    estaAutenticado.mockReturnValue(true);
    usuarioSignal.set(usuarioPrueba('AUDITOR_SST'));
    await expect(resolver(ejecutar({ permiso: 'diagnostico.ver' }))).resolves.toBe(true);
  });

  it('should redirigir a /acceso-denegado si falta el permiso', async () => {
    estaAutenticado.mockReturnValue(true);
    usuarioSignal.set(usuarioPrueba('CONSULTA', ['inicio.ver']));
    const router = TestBed.inject(Router);
    await expect(resolver(ejecutar({ permiso: 'diagnostico.ver' }))).resolves.toEqual(
      router.createUrlTree(['/acceso-denegado'])
    );
  });

  it('should exigir todos los permisos de data.permisos', async () => {
    estaAutenticado.mockReturnValue(true);
    usuarioSignal.set(usuarioPrueba('CONSULTA', ['planes_mejora.ver']));
    const router = TestBed.inject(Router);
    await expect(
      resolver(ejecutar({ permisos: ['planes_mejora.ver', 'diagnostico.ver'] }))
    ).resolves.toEqual(router.createUrlTree(['/acceso-denegado']));
  });

  it('should redirigir a /login si la hidratacion deja usuario nulo', async () => {
    estaAutenticado.mockReturnValue(true);
    usuarioSignal.set(null);
    const router = TestBed.inject(Router);
    await expect(resolver(ejecutar({ permiso: 'diagnostico.ver' }, '/privado'))).resolves.toEqual(
      router.createUrlTree(['/login'], { queryParams: { returnUrl: '/privado' } })
    );
  });

  it('should denegar si la ruta no declara permisos', async () => {
    estaAutenticado.mockReturnValue(true);
    usuarioSignal.set(usuarioPrueba('AUDITOR_SST'));
    const router = TestBed.inject(Router);
    await expect(resolver(ejecutar({}))).resolves.toEqual(router.createUrlTree(['/acceso-denegado']));
  });

  it('should redirigir a /login si no hay sesion', () => {
    estaAutenticado.mockReturnValue(false);
    const router = TestBed.inject(Router);
    expect(ejecutar({ permiso: 'diagnostico.ver' }, '/privado')).toEqual(
      router.createUrlTree(['/login'], { queryParams: { returnUrl: '/privado' } })
    );
    expect(esperarHidratacion).not.toHaveBeenCalled();
  });
});
