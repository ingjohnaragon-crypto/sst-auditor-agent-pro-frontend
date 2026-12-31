import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { convertToParamMap, provideRouter } from '@angular/router';
import { ActivatedRoute } from '@angular/router';
import { of, throwError } from 'rxjs';

import { ServicioModal } from '@app/shared';

import { ServicioAutenticacion } from '../../../../nucleo/auth/servicio-autenticacion';
import type { UsuarioAutenticado } from '../../../../nucleo/auth/modelos/usuario-autenticado';
import { usuarioPrueba } from '../../../../nucleo/auth/pruebas/usuario-prueba';
import type { ParametroNormativo, VigenciaParametro } from '../../modelos';
import { ServicioParametricas } from '../../servicios/servicio-parametricas';
import { PaginaDetalleParametricaComponent } from './pagina-detalle-parametrica.component';

describe('PaginaDetalleParametricaComponent', () => {
  let fixture: ComponentFixture<PaginaDetalleParametricaComponent>;
  const usuario = signal<UsuarioAutenticado | null>(
    usuarioPrueba('AUDITOR_SST', ['parametricas.ver', 'parametricas.publicar'])
  );
  const vigencia: VigenciaParametro = {
    id: 'v1',
    parametro_id: 'p1',
    codigo: 'gtc45.nd',
    vigencia_desde: '2012-01-01',
    vigencia_hasta: null,
    valor: [10, 6, 2, 0],
    publicada_por: null,
    publicada_en: '2012-01-01T00:00:00Z',
    usada: true,
  };
  const parametro: ParametroNormativo = {
    id: 'p1',
    codigo: 'gtc45.nd',
    norma_origen: 'GTC45',
    nombre: 'Niveles de deficiencia',
    vigencia_activa: vigencia,
  };
  const api = {
    obtener: jest.fn(),
    listarHistorial: jest.fn(),
    obtenerImpacto: jest.fn(),
    publicar: jest.fn(),
  };
  const modalApi = { abrir: jest.fn() };

  beforeEach(async () => {
    jest.clearAllMocks();
    usuario.set(usuarioPrueba('AUDITOR_SST', ['parametricas.ver', 'parametricas.publicar']));
    api.obtener.mockReturnValue(of(parametro));
    api.listarHistorial.mockReturnValue(of([vigencia]));
    api.obtenerImpacto.mockReturnValue(
      of({
        codigo: 'gtc45.nd',
        vigencia_id: 'v1',
        autoevaluaciones: 0,
        evaluaciones_riesgo: 1,
        periodos_indicador: 0,
      })
    );
    api.publicar.mockReturnValue(of(vigencia));
    modalApi.abrir.mockReturnValue({ closed: of(true) });

    await TestBed.configureTestingModule({
      imports: [PaginaDetalleParametricaComponent],
      providers: [
        { provide: ServicioParametricas, useValue: api },
        { provide: ServicioModal, useValue: modalApi },
        {
          provide: ServicioAutenticacion,
          useValue: {
            usuarioActual: usuario.asReadonly(),
            tienePermiso: (codigo: string) => usuario()?.permisos.includes(codigo) ?? false,
          },
        },
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ codigo: 'gtc45.nd' }) } },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(PaginaDetalleParametricaComponent);
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.detectChanges();
  });

  it('should mostrar valor e historial en solo lectura', () => {
    const raiz = fixture.nativeElement as HTMLElement;
    const texto = raiz.textContent ?? '';
    expect(raiz.querySelector('h1')?.textContent?.trim()).toBe('Niveles de deficiencia');
    expect(texto).toContain('gtc45.nd');
    expect(texto).toContain('2012-01-01');
    expect(texto).toContain('Publicar vigencia nueva');
  });

  it('should ocultar el formulario sin parametricas.publicar', () => {
    usuario.set(usuarioPrueba('AUDITOR_SST', ['parametricas.ver']));
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain(
      'Publicar vigencia nueva'
    );
  });

  it('should publicar tras confirmar el impacto', async () => {
    await fixture.componentInstance.publicar({
      vigencia_desde: '2027-01-01',
      valor: [10, 6, 2, 0],
    });
    expect(api.obtenerImpacto).toHaveBeenCalledWith('gtc45.nd');
    expect(api.publicar).toHaveBeenCalled();
    expect(fixture.componentInstance.mensajeExito).toContain('publicada');
  });

  it('should no publicar si se cancela la confirmacion', async () => {
    modalApi.abrir.mockReturnValue({ closed: of(false) });
    await fixture.componentInstance.publicar({
      vigencia_desde: '2027-01-01',
      valor: [10, 6, 2, 0],
    });
    expect(api.publicar).not.toHaveBeenCalled();
  });

  it('should mostrar error al cargar el detalle', async () => {
    api.obtener.mockReturnValue(throwError(() => new Error('fallo')));
    await fixture.componentInstance.cargar();
    expect(fixture.componentInstance.mensajeError).toContain('No fue posible cargar');
  });

  it('should mostrar el mensaje 409 del API', async () => {
    api.publicar.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 409,
            error: { codigo: 'VIGENCIA_SOLAPADA', mensaje: 'Ya existe una vigencia que se cruza' },
          })
      )
    );
    await fixture.componentInstance.publicar({
      vigencia_desde: '2027-01-01',
      valor: [10, 6, 2, 0],
    });
    expect(fixture.componentInstance.mensajeError).toContain('Ya existe una vigencia');
  });
});
