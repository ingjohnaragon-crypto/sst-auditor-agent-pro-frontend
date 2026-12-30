import { TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';

import { DialogoPerfilAccesosComponent } from './dialogo-perfil-accesos.component';

describe('DialogoPerfilAccesosComponent', () => {
  it('should emitir el nombre del perfil nuevo', async () => {
    const cerrar = jest.fn();
    await TestBed.configureTestingModule({
      imports: [DialogoPerfilAccesosComponent],
      providers: [
        { provide: DIALOG_DATA, useValue: { modo: 'crear' } },
        { provide: DialogRef, useValue: { close: cerrar } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(DialogoPerfilAccesosComponent);
    fixture.detectChanges();
    fixture.componentInstance.formulario.patchValue({ nombre: 'Auditores', descripcion: 'Zona' });
    fixture.componentInstance.guardar();
    expect(cerrar).toHaveBeenCalledWith({ nombre: 'Auditores', descripcion: 'Zona' });
  });

  it('should dejar SUPERADMIN en solo lectura', async () => {
    await TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DialogoPerfilAccesosComponent],
      providers: [
        {
          provide: DIALOG_DATA,
          useValue: {
            modo: 'editar',
            perfil: {
              id: 's1',
              codigo: 'SUPERADMIN',
              nombre: 'Superadministrador',
              descripcion: null,
              es_sistema: true,
              permisos: [],
              total_usuarios: 1,
            },
          },
        },
        { provide: DialogRef, useValue: { close: jest.fn() } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(DialogoPerfilAccesosComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.formulario.controls.nombre.disabled).toBe(true);
    expect((fixture.nativeElement as HTMLElement).textContent).toContain('solo lectura');
    fixture.componentInstance.guardar();
  });

  it('should cancelar y no guardar un nombre vacio', async () => {
    const cerrar = jest.fn();
    await TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [DialogoPerfilAccesosComponent],
      providers: [
        { provide: DIALOG_DATA, useValue: { modo: 'crear' } },
        { provide: DialogRef, useValue: { close: cerrar } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(DialogoPerfilAccesosComponent);
    fixture.detectChanges();
    fixture.componentInstance.guardar();
    expect(cerrar).not.toHaveBeenCalled();
    fixture.componentInstance.cancelar();
    expect(cerrar).toHaveBeenCalledWith(undefined);
  });
});
