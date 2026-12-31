import { NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';

import { BotonComponent } from '@app/shared';

import { ICONOS_SST } from '../../../../shared/iconos/iconos-sst';
import type { PerfilAcceso } from '../../modelos';

@Component({
  selector: 'app-lista-perfiles-accesos',
  standalone: true,
  imports: [NgFor, NgIf, NgIconComponent, BotonComponent],
  providers: [provideIcons(ICONOS_SST)],
  templateUrl: './lista-perfiles-accesos.component.html',
  styleUrls: ['./lista-perfiles-accesos.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListaPerfilesAccesosComponent {
  @Input({ required: true }) perfiles: PerfilAcceso[] = [];
  @Input() perfilSeleccionadoId = '';
  @Output() alSeleccionar = new EventEmitter<PerfilAcceso>();
  @Output() alAbrirMatriz = new EventEmitter<PerfilAcceso>();
  @Output() alEditar = new EventEmitter<PerfilAcceso>();
  @Output() alEliminar = new EventEmitter<PerfilAcceso>();

  readonly trackPerfil = (_indice: number, perfil: PerfilAcceso): string => perfil.id;
}
