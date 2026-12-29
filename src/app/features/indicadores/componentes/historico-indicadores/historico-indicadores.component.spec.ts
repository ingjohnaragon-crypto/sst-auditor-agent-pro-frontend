import { ComponentFixture, TestBed } from '@angular/core/testing';

import type { RespuestaPeriodoIndicador } from '../../modelos';
import { HistoricoIndicadoresComponent } from './historico-indicadores.component';

describe('HistoricoIndicadoresComponent', () => {
  let fixture: ComponentFixture<HistoricoIndicadoresComponent>;

  const periodo: RespuestaPeriodoIndicador = {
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
      meta: '10',
      sentido: 'MAXIMIZAR',
      cumplida: false,
      desviacion_absoluta: '-6.00',
      desviacion_porcentual: '-60.00',
    },
    fecha_creacion: '2026-01-01T00:00:00Z',
    fecha_actualizacion: '2026-01-01T00:00:00Z',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HistoricoIndicadoresComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(HistoricoIndicadoresComponent);
  });

  it('should listar el período con las tasas del API', () => {
    fixture.componentInstance.periodos = [periodo];
    fixture.detectChanges();
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(texto).toContain('2026-1');
    expect(texto).toContain('2.00');
    expect(texto).toContain('Minimizar');
    expect(texto).toContain('Maximizar');
    expect(texto).toContain('Cumplida');
    expect(texto).toContain('No cumplida');
  });

  it('should avisar cuando no hay períodos', () => {
    fixture.detectChanges();
    expect((fixture.nativeElement as HTMLElement).textContent).toContain(
      'aún no tiene períodos'
    );
  });
});
