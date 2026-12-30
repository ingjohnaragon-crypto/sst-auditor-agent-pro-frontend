import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { SiTienePermisoDirective } from './si-tiene-permiso.directive';
import { ServicioAutenticacion } from '../../nucleo/auth/servicio-autenticacion';
import type { UsuarioAutenticado } from '../../nucleo/auth/modelos/usuario-autenticado';
import { usuarioPrueba } from '../../nucleo/auth/pruebas/usuario-prueba';

@Component({
  standalone: true,
  imports: [SiTienePermisoDirective],
  template: `<p *appSiTienePermiso="'diagnostico.crear'" class="secreto">contenido</p>`,
})
class AnfitrionDirectiveComponent {}

describe('SiTienePermisoDirective', () => {
  let fixture: ComponentFixture<AnfitrionDirectiveComponent>;
  let usuarioSignal: ReturnType<typeof signal<UsuarioAutenticado | null>>;

  beforeEach(async () => {
    usuarioSignal = signal<UsuarioAutenticado | null>(null);

    await TestBed.configureTestingModule({
      imports: [AnfitrionDirectiveComponent],
      providers: [
        {
          provide: ServicioAutenticacion,
          useValue: {
            usuarioActual: usuarioSignal.asReadonly(),
            tienePermiso: (codigo: string) => usuarioSignal()?.permisos.includes(codigo) ?? false,
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AnfitrionDirectiveComponent);
  });

  it('should renderizar el contenido si el permiso esta presente', () => {
    usuarioSignal.set(usuarioPrueba('AUDITOR_SST'));
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('.secreto'))).toBeTruthy();
  });

  it('should no renderizar si el permiso falta', () => {
    usuarioSignal.set(usuarioPrueba('CONSULTA'));
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('.secreto'))).toBeNull();
  });

  it('should actualizar la vista al cambiar la sesion', () => {
    usuarioSignal.set(usuarioPrueba('CONSULTA'));
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('.secreto'))).toBeNull();

    usuarioSignal.set(usuarioPrueba('AUDITOR_SST'));
    fixture.detectChanges();
    expect(fixture.debugElement.query(By.css('.secreto'))).toBeTruthy();
  });
});
