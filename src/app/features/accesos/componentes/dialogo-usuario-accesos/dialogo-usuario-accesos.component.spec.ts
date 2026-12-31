import { TestBed } from '@angular/core/testing';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';

import { DialogoUsuarioAccesosComponent } from './dialogo-usuario-accesos.component';

describe('DialogoUsuarioAccesosComponent', () => {
  const cerrar = jest.fn();

  async function crear(modo: 'crear' | 'editar' = 'crear') {
    cerrar.mockReset();
    await TestBed.configureTestingModule({
      imports: [DialogoUsuarioAccesosComponent],
      providers: [
        {
          provide: DIALOG_DATA,
          useValue: {
            modo,
            perfiles: [
              {
                id: 'p1',
                codigo: 'CONSULTA',
                nombre: 'Consulta',
                descripcion: null,
                es_sistema: false,
                permisos: [],
                total_usuarios: 1,
              },
            ],
            usuario:
              modo === 'editar'
                ? {
                    id: 'u1',
                    nombre_completo: 'Ana',
                    correo: 'ana@empresa.com',
                    activo: true,
                    perfiles: [{ id: 'p1', codigo: 'CONSULTA', nombre: 'Consulta' }],
                    fecha_creacion: '2026-01-01',
                  }
                : undefined,
          },
        },
        { provide: DialogRef, useValue: { close: cerrar } },
      ],
    }).compileComponents();
    const fixture = TestBed.createComponent(DialogoUsuarioAccesosComponent);
    fixture.detectChanges();
    return fixture;
  }

  it('should no guardar un alta sin perfil', async () => {
    const fixture = await crear();
    fixture.componentInstance.formulario.patchValue({
      nombre_completo: 'Ana',
      correo: 'ana@empresa.com',
      contrasena: 'Password1!',
      perfil_ids: [],
    });
    fixture.componentInstance.guardar();
    expect(cerrar).not.toHaveBeenCalled();
  });

  it('should emitir el alta con perfil y contrasena', async () => {
    const fixture = await crear();
    fixture.componentInstance.formulario.patchValue({
      nombre_completo: 'Ana',
      correo: 'ana@empresa.com',
      contrasena: 'Password1!',
    });
    fixture.componentInstance.alternarPerfil('p1', true);
    fixture.componentInstance.guardar();
    expect(cerrar).toHaveBeenCalledWith(
      expect.objectContaining({ correo: 'ana@empresa.com', perfil_ids: ['p1'] })
    );
  });

  it('should permitir editar sin nueva contrasena', async () => {
    const fixture = await crear('editar');
    fixture.componentInstance.guardar();
    expect(cerrar).toHaveBeenCalledWith(expect.objectContaining({ contrasena: '', activo: true }));
  });

  it('should quitar un perfil y cancelar', async () => {
    const fixture = await crear('editar');
    fixture.componentInstance.alternarPerfil('p1', false);
    expect(fixture.componentInstance.estaSeleccionado('p1')).toBe(false);
    fixture.componentInstance.cancelar();
    expect(cerrar).toHaveBeenCalledWith(undefined);
  });
});
