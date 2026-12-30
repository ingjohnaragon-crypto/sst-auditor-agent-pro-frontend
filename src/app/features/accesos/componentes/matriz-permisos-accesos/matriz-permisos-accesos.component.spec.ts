import { ComponentFixture, TestBed } from '@angular/core/testing';

import type { FuncionalidadAcceso, PerfilAcceso } from '../../modelos';
import { MatrizPermisosAccesosComponent } from './matriz-permisos-accesos.component';

describe('MatrizPermisosAccesosComponent', () => {
  let fixture: ComponentFixture<MatrizPermisosAccesosComponent>;
  const funcionalidades: FuncionalidadAcceso[] = [
    {
      codigo: 'diagnostico',
      nombre: 'Diagnóstico',
      permisos: [
        { codigo: 'diagnostico.ver', accion: 'ver', reservado: false },
        { codigo: 'diagnostico.editar', accion: 'editar', reservado: false },
      ],
    },
    {
      codigo: 'modulo_nuevo',
      nombre: 'Módulo nuevo',
      permisos: [{ codigo: 'modulo_nuevo.ver', accion: 'ver', reservado: false }],
    },
    {
      codigo: 'accesos',
      nombre: 'Accesos',
      permisos: [{ codigo: 'accesos.administrar', accion: 'administrar', reservado: true }],
    },
  ];
  const perfil: PerfilAcceso = {
    id: 'p1',
    codigo: 'CONSULTA',
    nombre: 'Consulta',
    descripcion: null,
    es_sistema: false,
    permisos: ['diagnostico.ver'],
    total_usuarios: 1,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MatrizPermisosAccesosComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(MatrizPermisosAccesosComponent);
    fixture.componentInstance.funcionalidades = funcionalidades;
    fixture.componentInstance.perfil = perfil;
    fixture.componentInstance.permisos = [...perfil.permisos];
    fixture.detectChanges();
  });

  it('should mostrar una funcionalidad nueva y la casilla reservada de Accesos', () => {
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(texto).toContain('Consulta');
    expect(texto).toContain('Módulo nuevo');
    expect(texto).toContain('administrar');
    const reservada = (fixture.nativeElement as HTMLElement).querySelector(
      'input[aria-label="Accesos administrar"]'
    ) as HTMLInputElement | null;
    expect(reservada).toBeTruthy();
    expect(reservada?.disabled).toBe(true);
    expect(reservada?.checked).toBe(false);
    const filas = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('tbody tr')
    );
    expect(filas[0]?.classList.contains('bg-white')).toBe(true);
    expect(filas[1]?.classList.contains('bg-slate-50')).toBe(true);
  });

  it('should marcar ver al marcar editar', () => {
    const cambios: string[][] = [];
    fixture.componentInstance.alCambiar.subscribe((valor) => cambios.push(valor));
    fixture.componentInstance.cambiar('diagnostico.editar', true);
    expect(cambios[0]).toEqual(expect.arrayContaining(['diagnostico.editar', 'diagnostico.ver']));
  });

  it('should limpiar la fila al desmarcar ver', () => {
    fixture.componentInstance.permisos = ['diagnostico.ver', 'diagnostico.editar'];
    const cambios: string[][] = [];
    fixture.componentInstance.alCambiar.subscribe((valor) => cambios.push(valor));
    fixture.componentInstance.cambiar('diagnostico.ver', false);
    expect(cambios[0]).toEqual([]);
  });

  it('should no editar ni guardar un perfil de sistema', () => {
    fixture.componentInstance.perfil = { ...perfil, es_sistema: true };
    const cambios = jest.fn();
    const guardar = jest.fn();
    fixture.componentInstance.alCambiar.subscribe(cambios);
    fixture.componentInstance.alGuardar.subscribe(guardar);
    fixture.componentInstance.cambiar('diagnostico.editar', true);
    fixture.componentInstance.guardar();
    expect(cambios).not.toHaveBeenCalled();
    expect(guardar).not.toHaveBeenCalled();
  });

  it('should emitir los permisos al guardar', () => {
    const guardar = jest.fn();
    fixture.componentInstance.alGuardar.subscribe(guardar);
    fixture.componentInstance.guardar();
    expect(guardar).toHaveBeenCalledWith(['diagnostico.ver']);
  });

  it('should no enviar el permiso reservado al guardar', () => {
    fixture.componentInstance.permisos = ['diagnostico.ver', 'accesos.administrar'];
    const guardar = jest.fn();
    fixture.componentInstance.alGuardar.subscribe(guardar);
    fixture.componentInstance.guardar();
    expect(guardar).toHaveBeenCalledWith(['diagnostico.ver']);
  });

  it('should marcar administrar en el perfil de sistema', () => {
    fixture.componentRef.setInput('perfil', {
      ...perfil,
      es_sistema: true,
      permisos: ['diagnostico.ver', 'accesos.administrar'],
    });
    fixture.componentRef.setInput('permisos', ['diagnostico.ver', 'accesos.administrar']);
    fixture.detectChanges();
    expect(fixture.componentInstance.estaMarcado('accesos.administrar')).toBe(true);
    const reservada = (fixture.nativeElement as HTMLElement).querySelector(
      'input[aria-label="Accesos administrar"]'
    ) as HTMLInputElement | null;
    expect(reservada?.checked).toBe(true);
    expect(reservada?.disabled).toBe(true);
  });
});
