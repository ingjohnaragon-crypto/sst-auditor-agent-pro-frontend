import { ComponentFixture, TestBed } from '@angular/core/testing';

import type { PerfilAcceso } from '../../modelos';
import { ListaPerfilesAccesosComponent } from './lista-perfiles-accesos.component';

describe('ListaPerfilesAccesosComponent', () => {
  let fixture: ComponentFixture<ListaPerfilesAccesosComponent>;
  const sistema: PerfilAcceso = {
    id: 's1',
    codigo: 'SUPERADMIN',
    nombre: 'Superadministrador',
    descripcion: null,
    es_sistema: true,
    permisos: [],
    total_usuarios: 1,
  };
  const custom: PerfilAcceso = {
    id: 'p1',
    codigo: 'AUDITORES',
    nombre: 'Auditores',
    descripcion: null,
    es_sistema: false,
    permisos: [],
    total_usuarios: 2,
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ListaPerfilesAccesosComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(ListaPerfilesAccesosComponent);
    fixture.componentInstance.perfiles = [sistema, custom];
    fixture.detectChanges();
  });

  it('should mostrar total de usuarios y ocultar eliminar en sistema', () => {
    const texto = (fixture.nativeElement as HTMLElement).textContent ?? '';
    expect(texto).toContain('1');
    expect(texto).toContain('Sistema');
    const eliminar = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button')
    ).filter((boton) => boton.textContent?.includes('Eliminar'));
    expect(eliminar).toHaveLength(1);
    expect((fixture.nativeElement as HTMLElement).querySelector('table')).toBeTruthy();
    expect(texto).toContain('Acciones');
    expect(texto).toContain('Matriz');
  });

  it('should abrir la matriz del perfil desde las acciones', () => {
    const abrir = jest.fn();
    fixture.componentInstance.alAbrirMatriz.subscribe(abrir);
    const botones = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button')
    );
    botones.find((boton) => boton.textContent?.includes('Matriz'))?.click();
    expect(abrir).toHaveBeenCalledWith(sistema);
  });

  it('should seleccionar el perfil al pulsar la fila', () => {
    const seleccionar = jest.fn();
    fixture.componentInstance.alSeleccionar.subscribe(seleccionar);
    (fixture.nativeElement as HTMLElement).querySelector('tbody tr')?.dispatchEvent(
      new Event('click')
    );
    expect(seleccionar).toHaveBeenCalledWith(sistema);
  });
});
