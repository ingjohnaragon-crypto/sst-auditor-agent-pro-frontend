import { TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';

import { DialogoConfirmacionAccesosComponent } from './dialogo-confirmacion-accesos.component';

describe('DialogoConfirmacionAccesosComponent', () => {
  it('should devolver la decision elegida', async () => {
    const cerrar = jest.fn();
    await TestBed.configureTestingModule({
      imports: [DialogoConfirmacionAccesosComponent],
      providers: [
        {
          provide: DIALOG_DATA,
          useValue: {
            titulo: 'Desactivar usuario',
            mensaje: 'No podrá iniciar sesión.',
            etiquetaConfirmar: 'Desactivar',
          },
        },
        { provide: DialogRef, useValue: { close: cerrar } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(DialogoConfirmacionAccesosComponent);
    fixture.detectChanges();

    fixture.componentInstance.responder(true);

    expect(cerrar).toHaveBeenCalledWith(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('Desactivar');
  });
});
