import { ComponentFixture, TestBed } from '@angular/core/testing';

import type { RespuestaIndicadores } from '../../modelos';
import { ResultadoIndicadoresComponent } from './resultado-indicadores.component';

describe('ResultadoIndicadoresComponent', () => {
  let fixture: ComponentFixture<ResultadoIndicadoresComponent>;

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

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResultadoIndicadoresComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ResultadoIndicadoresComponent);
  });

  it('should pintar las tasas del API y distinguir el sentido', () => {
    fixture.componentInstance.resultado = resultado;
    fixture.detectChanges();
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';

    expect(texto).toContain('2.00');
    expect(texto).toContain('8.50');
    expect(texto).toContain('Minimizar');
    expect(texto).toContain('Maximizar');
    expect(texto).toContain('no supera la meta');
    expect(texto).toContain('alcanza o supera la meta');
    expect(texto).toContain('Meta cumplida');
    expect(texto).toContain('Meta no cumplida');
  });
});
