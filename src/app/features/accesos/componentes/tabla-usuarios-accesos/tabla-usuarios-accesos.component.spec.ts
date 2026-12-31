import { ComponentFixture, TestBed } from '@angular/core/testing';

import type { UsuarioAcceso } from '../../modelos';
import { TablaUsuariosAccesosComponent } from './tabla-usuarios-accesos.component';

describe('TablaUsuariosAccesosComponent', () => {
  let fixture: ComponentFixture<TablaUsuariosAccesosComponent>;
  const usuario: UsuarioAcceso = {
    id: 'u1',
    nombre_completo: 'Ana',
    correo: 'ana@empresa.com',
    activo: true,
    perfiles: [{ id: 'p1', codigo: 'CONSULTA', nombre: 'Consulta' }],
    fecha_creacion: '2026-01-01',
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TablaUsuariosAccesosComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(TablaUsuariosAccesosComponent);
    fixture.componentInstance.usuarios = [usuario];
    fixture.detectChanges();
  });

  it('should mostrar nombre correo perfiles estado y acciones en la fila', () => {
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(texto).toContain('Ana');
    expect(texto).toContain('ana@empresa.com');
    expect(texto).toContain('Consulta');
    expect(texto).toContain('Activo');
    expect(texto).toContain('Acciones');
    expect(texto).not.toContain('Password');
    expect((fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr')).toHaveLength(1);
  });

  it('should emitir editar y cambio de estado', () => {
    const editar = jest.fn();
    const estado = jest.fn();
    fixture.componentInstance.alEditar.subscribe(editar);
    fixture.componentInstance.alCambiarEstado.subscribe(estado);
    const botones = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button')
    );
    botones.find((boton) => boton.textContent?.includes('Editar'))?.click();
    botones.find((boton) => boton.textContent?.includes('Desactivar'))?.click();
    expect(editar).toHaveBeenCalledWith(usuario);
    expect(estado).toHaveBeenCalledWith(usuario);
  });

  it('should mostrar inactivo y perfiles vacios', () => {
    expect(fixture.componentInstance.nombresPerfiles({ ...usuario, perfiles: [] })).toBe('—');
    expect(fixture.componentInstance.trackUsuario(0, usuario)).toBe('u1');
  });
});
