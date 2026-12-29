import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '../../../../environments/environment';
import type {
  RespuestaIndicadores,
  RespuestaPeriodoIndicador,
  SolicitudCalcularIndicadores,
  SolicitudGuardarPeriodoIndicador,
} from '../modelos';
import { ServicioIndicadores } from './servicio-indicadores';

describe('ServicioIndicadores', () => {
  let servicio: ServicioIndicadores;
  let http: HttpTestingController;
  const base = `${environment.apiBaseUrl}/empresas/e1/indicadores`;

  const calculo: SolicitudCalcularIndicadores = {
    numero_accidentes: 2,
    dias_incapacidad: 1,
    dias_cargados: 1,
    horas_trabajadas: 240000,
    periodos_transcurridos: 6,
    periodos_totales: 12,
    meta_frecuencia: 5,
    sentido_frecuencia: 'MINIMIZAR',
    meta_severidad: 0,
    sentido_severidad: 'MINIMIZAR',
  };

  const resultado: RespuestaIndicadores = {
    tasa_frecuencia: '2.00',
    tasa_severidad: '2.00',
    frecuencia_proyectada: '4.00',
    severidad_proyectada: '4.00',
    frecuencia: {
      meta: '5',
      sentido: 'MINIMIZAR',
      cumplida: true,
      desviacion_absoluta: '-1.00',
      desviacion_porcentual: '-20.00',
    },
    severidad: {
      meta: '0',
      sentido: 'MINIMIZAR',
      cumplida: false,
      desviacion_absoluta: '4.00',
      desviacion_porcentual: null,
    },
  };

  const periodo: RespuestaPeriodoIndicador = {
    ...resultado,
    id: 'p1',
    empresa_id: 'e1',
    anio: 2026,
    mes: 3,
    numero_accidentes: 2,
    dias_incapacidad: 1,
    dias_cargados: 1,
    horas_trabajadas: '240000',
    periodos_transcurridos: 6,
    periodos_totales: 12,
    fecha_creacion: '2026-03-01T00:00:00Z',
    fecha_actualizacion: '2026-03-01T00:00:00Z',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ServicioIndicadores],
    });
    servicio = TestBed.inject(ServicioIndicadores);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('should calcular sin persistir', () => {
    servicio.calcular('e1', calculo).subscribe((respuesta) => expect(respuesta).toEqual(resultado));
    const peticion = http.expectOne(`${base}/calcular`);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(calculo);
    peticion.flush(resultado);
  });

  it('should guardar el período', () => {
    const solicitud: SolicitudGuardarPeriodoIndicador = { ...calculo, anio: 2026, mes: 3 };
    servicio.guardar('e1', solicitud).subscribe((respuesta) => expect(respuesta).toEqual(periodo));
    const peticion = http.expectOne(base);
    expect(peticion.request.method).toBe('POST');
    expect(peticion.request.body).toEqual(solicitud);
    peticion.flush(periodo);
  });

  it('should listar el histórico', () => {
    servicio.listar('e1').subscribe((lista) => expect(lista).toEqual([periodo]));
    const peticion = http.expectOne(base);
    expect(peticion.request.method).toBe('GET');
    peticion.flush([periodo]);
  });
});
