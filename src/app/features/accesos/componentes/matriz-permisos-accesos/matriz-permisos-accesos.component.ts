import { NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

import { BotonComponent } from '@app/shared';

import type { FuncionalidadAcceso, PerfilAcceso } from '../../modelos';
import { accionesVisibles, aplicarCambioPermiso } from '../../utilidades/aplicar-cambio-permiso';

@Component({
  selector: 'app-matriz-permisos-accesos',
  standalone: true,
  imports: [NgFor, NgIf, BotonComponent],
  templateUrl: './matriz-permisos-accesos.component.html',
  styleUrls: ['./matriz-permisos-accesos.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MatrizPermisosAccesosComponent {
  @Input({ required: true }) funcionalidades: FuncionalidadAcceso[] = [];
  @Input() perfil: PerfilAcceso | null = null;
  @Input() permisos: string[] = [];
  @Input() guardando = false;
  @Output() alCambiar = new EventEmitter<string[]>();
  @Output() alGuardar = new EventEmitter<string[]>();

  get acciones(): string[] {
    return accionesVisibles(this.funcionalidades);
  }

  get soloLectura(): boolean {
    return !this.perfil || this.perfil.es_sistema;
  }

  permisoDe(funcionalidad: FuncionalidadAcceso, accion: string) {
    return funcionalidad.permisos.find((permiso) => permiso.accion === accion);
  }

  casillaDeshabilitada(reservado: boolean): boolean {
    return this.soloLectura || reservado;
  }

  estaMarcado(codigo: string): boolean {
    return this.permisos.includes(codigo);
  }

  cambiar(codigo: string, marcado: boolean): void {
    if (this.soloLectura) {
      return;
    }
    this.alCambiar.emit(aplicarCambioPermiso(this.permisos, codigo, marcado, this.funcionalidades));
  }

  marcadoDesdeEvento(evento: Event): boolean {
    return (evento.target as HTMLInputElement).checked;
  }

  guardar(): void {
    if (this.soloLectura) {
      return;
    }
    const reservados = new Set(
      this.funcionalidades.flatMap((funcionalidad) =>
        funcionalidad.permisos.filter((permiso) => permiso.reservado).map((permiso) => permiso.codigo)
      )
    );
    this.alGuardar.emit(this.permisos.filter((codigo) => !reservados.has(codigo)));
  }

  readonly trackFuncionalidad = (_indice: number, item: FuncionalidadAcceso): string => item.codigo;
  readonly trackAccion = (_indice: number, accion: string): string => accion;
}
