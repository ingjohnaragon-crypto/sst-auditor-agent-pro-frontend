import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { NgIconComponent, provideIcons } from '@ng-icons/core';

import { ServicioAutenticacion } from '../../../nucleo/auth/servicio-autenticacion';
import { ICONOS_SST } from '../../../shared/iconos/iconos-sst';

@Component({
  selector: 'app-cabecera',
  standalone: true,
  imports: [NgIconComponent],
  providers: [provideIcons(ICONOS_SST)],
  templateUrl: './cabecera.component.html',
  styleUrls: ['./cabecera.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CabeceraComponent {
  readonly autenticacion = inject(ServicioAutenticacion);

  readonly nombrePerfiles = computed(() => {
    this.autenticacion.usuarioActual();
    return this.autenticacion.nombresPerfiles();
  });

  cerrarSesion(): void {
    this.autenticacion.cerrarSesion();
  }
}
