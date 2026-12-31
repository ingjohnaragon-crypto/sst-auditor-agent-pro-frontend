import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ResultadoFinalizacionComponent } from './resultado-finalizacion.component';

describe('ResultadoFinalizacionComponent', () => {
  it('should mostrar alerta de plan de mejora', async () => {
    await TestBed.configureTestingModule({
      imports: [ResultadoFinalizacionComponent],
    }).compileComponents();
    const fixture = TestBed.createComponent(ResultadoFinalizacionComponent);
    fixture.componentInstance.puntajeTotal = '72.50';
    fixture.componentInstance.requierePlanMejora = true;
    fixture.componentInstance.umbralPlanMejora = '80.00';
    fixture.detectChanges();
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(texto).toContain('72.50');
    expect(texto).toContain('Requiere plan de mejora');
    expect(texto).toContain('umbral 80.00 %');
    expect(texto).not.toContain('umbral 85 %');
  });
});
