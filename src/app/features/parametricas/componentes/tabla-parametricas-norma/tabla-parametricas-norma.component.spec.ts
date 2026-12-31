import { ComponentFixture, TestBed } from '@angular/core/testing';

import type { ParametroNormativo } from '../../modelos';
import { TablaParametricasNormaComponent } from './tabla-parametricas-norma.component';

describe('TablaParametricasNormaComponent', () => {
  let fixture: ComponentFixture<TablaParametricasNormaComponent>;
  const parametro: ParametroNormativo = {
    id: 'p1',
    codigo: 'gtc45.nd',
    norma_origen: 'GTC45',
    nombre: 'Niveles de deficiencia',
    vigencia_activa: {
      id: 'v1',
      parametro_id: 'p1',
      codigo: 'gtc45.nd',
      vigencia_desde: '2012-01-01',
      vigencia_hasta: null,
      valor: [10, 6, 2, 0],
      publicada_por: null,
      publicada_en: '2012-01-01T00:00:00Z',
      usada: true,
    },
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TablaParametricasNormaComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(TablaParametricasNormaComponent);
    fixture.componentInstance.norma = 'GTC45';
    fixture.componentInstance.parametros = [parametro];
    fixture.detectChanges();
  });

  it('should mostrar nombre, codigo y vigencia abierta', () => {
    const encabezados = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('th')
    ).map((celda) => celda.textContent?.trim());
    const celdas = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr td')
    ).map((celda) => celda.textContent?.trim());

    expect(encabezados.slice(0, 2)).toEqual(['Nombre', 'Código']);
    expect(celdas.slice(0, 2)).toEqual(['Niveles de deficiencia', 'gtc45.nd']);
    expect(celdas[2]).toContain('2012-01-01 → abierta');
  });
});
