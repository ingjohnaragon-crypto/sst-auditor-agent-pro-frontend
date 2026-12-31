import { HttpErrorResponse } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import type { ParametroNormativo } from '../../modelos';
import { ServicioParametricas } from '../../servicios/servicio-parametricas';
import { PaginaParametricasComponent } from './pagina-parametricas.component';

describe('PaginaParametricasComponent', () => {
  let fixture: ComponentFixture<PaginaParametricasComponent>;
  const parametro: ParametroNormativo = {
    id: 'p1',
    codigo: 'gtc45.nd',
    norma_origen: 'GTC45',
    nombre: 'Niveles de deficiencia',
    vigencia_activa: null,
  };
  const api = { listar: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    api.listar.mockReturnValue(of([parametro]));
    await TestBed.configureTestingModule({
      imports: [PaginaParametricasComponent],
      providers: [{ provide: ServicioParametricas, useValue: api }, provideRouter([])],
    }).compileComponents();
    fixture = TestBed.createComponent(PaginaParametricasComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should listar parametros agrupados por norma', () => {
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(texto).toContain('GTC45');
    expect(texto).toContain('gtc45.nd');
  });

  it('should navegar al detalle', async () => {
    const router = TestBed.inject(Router);
    const navegar = jest.spyOn(router, 'navigate').mockResolvedValue(true);
    fixture.componentInstance.verDetalle(parametro);
    expect(navegar).toHaveBeenCalledWith(['/parametricas', 'gtc45.nd']);
  });

  it('should usar un mensaje de respaldo si el error no es HTTP', async () => {
    api.listar.mockReturnValue(throwError(() => new Error('fallo')));
    await fixture.componentInstance.cargar();
    expect(fixture.componentInstance.mensajeError).toContain('No fue posible cargar');
  });

  it('should mostrar el mensaje del API cuando falla el listado', async () => {
    api.listar.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 403,
            error: { mensaje: 'No tienes permiso' },
          })
      )
    );
    await fixture.componentInstance.cargar();
    fixture.detectChanges();
    expect(fixture.componentInstance.mensajeError).toBe('No tienes permiso');
  });
});
