import { NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';

import { BotonComponent } from '@app/shared';

import { ICONOS_SST } from '../../../../shared/iconos/iconos-sst';
import type { UsuarioAcceso } from '../../modelos';

@Component({
  selector: 'app-tabla-usuarios-accesos',
  standalone: true,
  imports: [NgFor, NgIf, NgIconComponent, BotonComponent],
  providers: [provideIcons(ICONOS_SST)],
  templateUrl: './tabla-usuarios-accesos.component.html',
  styleUrls: ['./tabla-usuarios-accesos.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TablaUsuariosAccesosComponent {
  @Input({ required: true }) usuarios: UsuarioAcceso[] = [];
  @Input() cargando = false;
  @Output() alEditar = new EventEmitter<UsuarioAcceso>();
  @Output() alCambiarEstado = new EventEmitter<UsuarioAcceso>();

  readonly trackUsuario = (_indice: number, usuario: UsuarioAcceso): string => usuario.id;

  nombresPerfiles(usuario: UsuarioAcceso): string {
    return usuario.perfiles.map((perfil) => perfil.nombre).join(', ') || '—';
  }
}
