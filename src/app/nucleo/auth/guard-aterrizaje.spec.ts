import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { signal } from '@angular/core';
import { Observable, firstValueFrom, isObservable, of } from 'rxjs';

import { guardAterrizaje } from './guard-aterrizaje';
import { ServicioAutenticacion } from './servicio-autenticacion';
import type { UsuarioAutenticado } from './modelos/usuario-autenticado';
import { usuarioPrueba } from './pruebas/usuario-prueba';

describe('guardAterrizaje', () => {
  let usuarioSignal: ReturnType<typeof signal<UsuarioAutenticado | null>>;
  let estaAutenticado: jest.Mock;

  beforeEach(() => {
    usuarioSignal = signal<UsuarioAutenticado | null>(null);
    estaAutenticado = jest.fn();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: ServicioAutenticacion,
          useValue: {
            estaAutenticado,
            esperarHidratacion: () => of(usuarioSignal()),
            usuarioActual: usuarioSignal.asReadonly(),
            tienePermiso: (codigo: string) => usuarioSignal()?.permisos.includes(codigo) ?? false,
          },
        },
      ],
    });
  });

  function ejecutar() {
    return TestBed.runInInjectionContext(() =>
      guardAterrizaje({} as never, { url: '/' } as never)
    );
  }

  async function resolver(resultado: ReturnType<typeof ejecutar>): Promise<boolean | UrlTree> {
    if (isObservable(resultado)) {
      return firstValueFrom(resultado as Observable<boolean | UrlTree>);
    }
    return resultado as boolean | UrlTree;
  }

  it('should enviar al primer modulo permitido', async () => {
    estaAutenticado.mockReturnValue(true);
    usuarioSignal.set(usuarioPrueba('CONSULTA', ['matriz_riesgos.ver']));
    const router = TestBed.inject(Router);
    await expect(resolver(ejecutar())).resolves.toEqual(router.createUrlTree(['/matriz-riesgos']));
  });

  it('should redirigir a /login si no hay sesion', () => {
    estaAutenticado.mockReturnValue(false);
    const router = TestBed.inject(Router);
    expect(ejecutar()).toEqual(router.createUrlTree(['/login']));
  });

  it('should enviar a /acceso-denegado si no hay ningun modulo', async () => {
    estaAutenticado.mockReturnValue(true);
    usuarioSignal.set(usuarioPrueba('CONSULTA', []));
    const router = TestBed.inject(Router);
    await expect(resolver(ejecutar())).resolves.toEqual(router.createUrlTree(['/acceso-denegado']));
  });
});
