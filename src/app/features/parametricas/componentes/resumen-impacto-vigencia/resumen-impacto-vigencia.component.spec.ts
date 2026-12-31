import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResumenImpactoVigenciaComponent } from './resumen-impacto-vigencia.component';

describe('ResumenImpactoVigenciaComponent', () => {
  let fixture: ComponentFixture<ResumenImpactoVigenciaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ResumenImpactoVigenciaComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ResumenImpactoVigenciaComponent);
    fixture.componentInstance.impacto = {
      codigo: 'gtc45.nd',
      vigencia_id: 'v1',
      autoevaluaciones: 1,
      evaluaciones_riesgo: 2,
      periodos_indicador: 3,
    };
    fixture.detectChanges();
  });

  it('should mostrar los conteos de impacto', () => {
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(texto).toContain('1 autoevaluaciones');
    expect(texto).toContain('2 evaluaciones de riesgo');
    expect(texto).toContain('3 períodos');
  });
});
