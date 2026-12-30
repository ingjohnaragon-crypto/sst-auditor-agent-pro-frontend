import {
  Directive,
  Input,
  TemplateRef,
  ViewContainerRef,
  effect,
  inject,
} from '@angular/core';

import { ServicioAutenticacion } from '../../nucleo/auth/servicio-autenticacion';

/**
 * Directiva estructural: muestra el contenido si la sesión tiene el permiso.
 * Control de UX — la autorización real la impone el backend.
 *
 * Uso: `*appSiTienePermiso="'diagnostico.crear'"`
 *
 * Usa `@Input()` decorator, no Signal input: Angular 17.3 no registra `input()`
 * en directivas de atributo puras bajo el TestBed/JIT de este proyecto (NG0303).
 */
@Directive({
  selector: '[appSiTienePermiso]',
  standalone: true,
})
export class SiTienePermisoDirective {
  private readonly plantilla = inject(TemplateRef<unknown>);
  private readonly contenedor = inject(ViewContainerRef);
  private readonly autenticacion = inject(ServicioAutenticacion);

  private codigo = '';
  private vistaCreada = false;

  constructor() {
    effect(() => {
      this.autenticacion.usuarioActual();
      this.actualizarVista();
    });
  }

  @Input({ required: true })
  set appSiTienePermiso(codigo: string) {
    this.codigo = codigo;
    this.actualizarVista();
  }

  private actualizarVista(): void {
    const permitido = this.autenticacion.tienePermiso(this.codigo);

    if (permitido && !this.vistaCreada) {
      this.contenedor.createEmbeddedView(this.plantilla);
      this.vistaCreada = true;
    } else if (!permitido && this.vistaCreada) {
      this.contenedor.clear();
      this.vistaCreada = false;
    }
  }
}
