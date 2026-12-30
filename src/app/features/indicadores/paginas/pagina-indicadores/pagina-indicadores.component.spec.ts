import { HttpErrorResponse } from '@angular/common/http';
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';

import type {
  RolUsuario,
  UsuarioAutenticado,
} from '../../../../nucleo/auth/modelos/usuario-autenticado';
import { ServicioAutenticacion } from '../../../../nucleo/auth/servicio-autenticacion';
import { usuarioPrueba } from '../../../../nucleo/auth/pruebas/usuario-prueba';
import { ServicioEmpresas } from '../../../diagnostico/servicios/servicio-empresas';
import type { RespuestaIndicadores, RespuestaPeriodoIndicador } from '../../modelos';
import { ServicioIndicadores } from '../../servicios/servicio-indicadores';
import { PaginaIndicadoresComponent } from './pagina-indicadores.component';

describe('PaginaIndicadoresComponent', () => {
  let fixture: ComponentFixture<PaginaIndicadoresComponent>;
  let componente: PaginaIndicadoresComponent;

  const usuario = signal<UsuarioAutenticado | null>(null);
  const empresasApi = { listar: jest.fn() };
  const indicadoresApi = {
    calcular: jest.fn(),
    guardar: jest.fn(),
    listar: jest.fn(),
  };

  const resultado: RespuestaIndicadores = {
    tasa_frecuencia: '2.00',
    tasa_severidad: '8.50',
    frecuencia_proyectada: '4.00',
    severidad_proyectada: '17.00',
    frecuencia: {
      meta: '5',
      sentido: 'MINIMIZAR',
      cumplida: true,
      desviacion_absoluta: '-1.00',
      desviacion_porcentual: '-20.00',
    },
    severidad: {
      meta: '10',
      sentido: 'MAXIMIZAR',
      cumplida: false,
      desviacion_absoluta: '7.00',
      desviacion_porcentual: '70.00',
    },
  };

  const periodo: RespuestaPeriodoIndicador = {
    ...resultado,
    id: 'p1',
    empresa_id: 'e1',
    anio: 2026,
    mes: 1,
    numero_accidentes: 2,
    dias_incapacidad: 1,
    dias_cargados: 1,
    horas_trabajadas: '240000',
    periodos_transcurridos: 6,
    periodos_totales: 12,
    fecha_creacion: '2026-01-01T00:00:00Z',
    fecha_actualizacion: '2026-01-01T00:00:00Z',
  };

  function establecerUsuario(rol: RolUsuario): void {
    usuario.set(usuarioPrueba(rol));
  }

  function completarFormulario(): void {
    componente.formulario.patchValue({
      anio: 2026,
      mes: 1,
      numero_accidentes: 2,
      dias_incapacidad: 1,
      dias_cargados: 1,
      horas_trabajadas: 240000,
      periodos_transcurridos: 6,
      periodos_totales: 12,
      meta_frecuencia: 5,
      sentido_frecuencia: 'MINIMIZAR',
      meta_severidad: 10,
      sentido_severidad: 'MAXIMIZAR',
    });
  }

  beforeEach(async () => {
    establecerUsuario('AUDITOR_SST');
    empresasApi.listar.mockReturnValue(of([{ id: 'e1', razon_social: 'ACME', nit: '1' }]));
    indicadoresApi.listar.mockReset();
    indicadoresApi.listar.mockReturnValue(of([]));
    indicadoresApi.calcular.mockReset();
    indicadoresApi.guardar.mockReset();

    await TestBed.configureTestingModule({
      imports: [PaginaIndicadoresComponent],
      providers: [
        { provide: ServicioEmpresas, useValue: empresasApi },
        { provide: ServicioIndicadores, useValue: indicadoresApi },
        {
          provide: ServicioAutenticacion,
          useValue: {
            usuarioActual: usuario.asReadonly(),
            tienePermiso: (codigo: string) => usuario()?.permisos.includes(codigo) ?? false,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(PaginaIndicadoresComponent);
    componente = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should cargar el histórico when hay una sola empresa', () => {
    expect(indicadoresApi.listar).toHaveBeenCalledWith('e1');
    expect(componente.empresaSeleccionadaId).toBe('e1');
  });

  it('should no llamar al API de indicadores when no hay empresa', () => {
    indicadoresApi.listar.mockClear();
    indicadoresApi.calcular.mockClear();
    indicadoresApi.guardar.mockClear();
    componente.seleccionarEmpresa('');
    fixture.detectChanges();
    completarFormulario();
    componente.calcular();
    componente.guardar();

    expect(componente.formulario.disabled).toBe(true);
    expect(indicadoresApi.listar).not.toHaveBeenCalled();
    expect(indicadoresApi.calcular).not.toHaveBeenCalled();
    expect(indicadoresApi.guardar).not.toHaveBeenCalled();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Selecciona una empresa para capturar indicadores'
    );
  });

  it('should avisar y no calcular when las horas trabajadas son 0', () => {
    indicadoresApi.calcular.mockClear();
    componente.formulario.patchValue({ horas_trabajadas: 0 });
    componente.calcular();
    fixture.detectChanges();

    expect(indicadoresApi.calcular).not.toHaveBeenCalled();
    expect(componente.mensajeError).toContain('horas trabajadas');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'Las horas trabajadas deben ser mayores que 0.'
    );
  });

  it('should mostrar las tasas del API al calcular', () => {
    completarFormulario();
    indicadoresApi.calcular.mockReturnValue(of(resultado));
    componente.calcular();
    fixture.detectChanges();

    expect(indicadoresApi.calcular).toHaveBeenCalled();
    expect(indicadoresApi.listar).toHaveBeenCalledTimes(1);
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(texto).toContain('2.00');
    expect(texto).toContain('8.50');
    expect(texto).toContain('Minimizar');
    expect(texto).toContain('Maximizar');
    expect(texto).toContain('Meta cumplida');
    expect(texto).toContain('Meta no cumplida');
  });

  it('should refrescar el histórico when guardar responde 201', () => {
    completarFormulario();
    indicadoresApi.guardar.mockReturnValue(of(periodo));
    indicadoresApi.listar.mockReturnValue(of([periodo]));
    componente.guardar();
    fixture.detectChanges();

    expect(indicadoresApi.guardar).toHaveBeenCalled();
    expect(componente.historico).toEqual([periodo]);
    expect(componente.mensajeExito).toContain('guardado');
  });

  it('should mostrar el 409 y no agregar otra fila', () => {
    completarFormulario();
    componente.historico = [periodo];
    indicadoresApi.guardar.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 409,
            error: {
              exito: false,
              codigo: 'PERIODO_INDICADOR_DUPLICADO',
              mensaje: 'Ya existe un período de indicadores para esa empresa',
            },
          })
      )
    );
    componente.guardar();
    fixture.detectChanges();

    expect(componente.historico).toEqual([periodo]);
    expect(componente.mensajeError).toContain('Ya existe un período');
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Ya existe un período');
  });

  it('should mostrar alerta when el API responde 422 o 403', () => {
    completarFormulario();
    indicadoresApi.calcular.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 422,
            error: { mensaje: 'El campo periodos_transcurridos no puede superar periodos_totales' },
          })
      )
    );
    componente.calcular();
    fixture.detectChanges();
    expect(componente.mensajeError).toContain('periodos_transcurridos');

    indicadoresApi.calcular.mockReturnValue(
      throwError(
        () =>
          new HttpErrorResponse({
            status: 403,
            error: { mensaje: 'No tiene permisos para realizar esta acción' },
          })
      )
    );
    componente.calcular();
    fixture.detectChanges();
    expect(componente.mensajeError).toContain('No tiene permisos');
  });

  it('should ocultar escritura when rol CONSULTA', () => {
    establecerUsuario('CONSULTA');
    componente.seleccionarEmpresa('e1');
    fixture.detectChanges();
    expect(componente.puedeEscribir).toBe(false);
    expect(componente.formulario.disabled).toBe(true);
    expect((fixture.nativeElement as HTMLElement).textContent).not.toContain('Guardar período');
  });
});
