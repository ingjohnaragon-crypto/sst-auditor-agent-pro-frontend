import { NgFor } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';

import { ENLACES_MENU } from '../../../nucleo/auth/constantes-permisos';
import { ServicioAutenticacion } from '../../../nucleo/auth/servicio-autenticacion';
import { ICONOS_SST } from '../../../shared/iconos/iconos-sst';

@Component({
  selector: 'app-barra-lateral',
  standalone: true,
  imports: [NgFor, NgIconComponent, RouterLink, RouterLinkActive],
  providers: [provideIcons(ICONOS_SST)],
  templateUrl: './barra-lateral.component.html',
  styleUrls: ['./barra-lateral.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BarraLateralComponent {
  private readonly autenticacion = inject(ServicioAutenticacion);

  readonly enlacesVisibles = computed(() => {
    this.autenticacion.usuarioActual();
    return ENLACES_MENU.filter((enlace) => this.autenticacion.tienePermiso(enlace.permiso));
  });

  readonly trackEnlace = (_indice: number, enlace: { ruta: string }): string => enlace.ruta;
}
