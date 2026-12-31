import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DialogoConfirmacionPublicacionComponent } from './dialogo-confirmacion-publicacion.component';

describe('DialogoConfirmacionPublicacionComponent', () => {
  let fixture: ComponentFixture<DialogoConfirmacionPublicacionComponent>;
  const dialogo = { close: jest.fn() };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DialogoConfirmacionPublicacionComponent],
      providers: [
        { provide: DialogRef, useValue: dialogo },
        {
          provide: DIALOG_DATA,
          useValue: {
            codigo: 'gtc45.nd',
            vigenciaDesde: '2027-01-01',
            impacto: {
              codigo: 'gtc45.nd',
              vigencia_id: 'v1',
              autoevaluaciones: 0,
              evaluaciones_riesgo: 4,
              periodos_indicador: 0,
            },
          },
        },
      ],
    }).compileComponents();
    fixture = TestBed.createComponent(DialogoConfirmacionPublicacionComponent);
    fixture.detectChanges();
  });

  it('should mostrar el impacto y confirmar', () => {
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('4 evaluaciones de riesgo');
    fixture.componentInstance.responder(true);
    expect(dialogo.close).toHaveBeenCalledWith(true);
  });
});
