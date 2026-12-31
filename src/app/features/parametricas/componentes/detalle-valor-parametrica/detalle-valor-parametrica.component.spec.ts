import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DetalleValorParametricaComponent } from './detalle-valor-parametrica.component';

describe('DetalleValorParametricaComponent', () => {
  let fixture: ComponentFixture<DetalleValorParametricaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DetalleValorParametricaComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(DetalleValorParametricaComponent);
    fixture.componentInstance.valor = [10, 6, 2, 0];
    fixture.componentInstance.vigenciaDesde = '2012-01-01';
    fixture.detectChanges();
  });

  it('should mostrar el valor en solo lectura', () => {
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(texto).toContain('2012-01-01');
    expect(texto).toContain('10');
    expect((fixture.nativeElement as HTMLElement).querySelector('textarea')).toBeNull();
  });
});
