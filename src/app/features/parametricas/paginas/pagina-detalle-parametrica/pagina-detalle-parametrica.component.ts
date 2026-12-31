import { NgFor, NgIf } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AlertaComponent, BotonComponent, ServicioModal } from '@app/shared';

import { mensajeErrorHttp } from '../../../archivos/utilidades/mensaje-error-http';
import { SiTienePermisoDirective } from '../../../../shared/directivas/si-tiene-permiso.directive';
import { DetalleValorParametricaComponent } from '../../componentes/detalle-valor-parametrica/detalle-valor-parametrica.component';
import {
  DialogoConfirmacionPublicacionComponent,
  type DatosConfirmacionPublicacion,
} from '../../componentes/dialogo-confirmacion-publicacion/dialogo-confirmacion-publicacion.component';
import { FormularioPublicarVigenciaComponent } from '../../componentes/formulario-publicar-vigencia/formulario-publicar-vigencia.component';
import type {
  ParametroNormativo,
  SolicitudPublicarVigencia,
  VigenciaParametro,
} from '../../modelos';
import { ServicioParametricas } from '../../servicios/servicio-parametricas';

@Component({
  selector: 'app-pagina-detalle-parametrica',
  standalone: true,
  imports: [
    NgFor,
    NgIf,
    RouterLink,
    AlertaComponent,
    BotonComponent,
    SiTienePermisoDirective,
    DetalleValorParametricaComponent,
    FormularioPublicarVigenciaComponent,
  ],
  templateUrl: './pagina-detalle-parametrica.component.html',
  styleUrls: ['./pagina-detalle-parametrica.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginaDetalleParametricaComponent implements OnInit {
  private readonly parametricas = inject(ServicioParametricas);
  private readonly ruta = inject(ActivatedRoute);
  private readonly modal = inject(ServicioModal);
  private readonly cdr = inject(ChangeDetectorRef);

  parametro: ParametroNormativo | null = null;
  historial: VigenciaParametro[] = [];
  cargando = false;
  publicando = false;
  mensajeError = '';
  mensajeExito = '';

  ngOnInit(): void {
    void this.cargar();
  }

  get codigo(): string {
    return this.ruta.snapshot.paramMap.get('codigo') ?? '';
  }

  async cargar(): Promise<void> {
    this.cargando = true;
    this.mensajeError = '';
    this.cdr.markForCheck();
    try {
      const [parametro, historial] = await Promise.all([
        firstValueFrom(this.parametricas.obtener(this.codigo)),
        firstValueFrom(this.parametricas.listarHistorial(this.codigo)),
      ]);
      this.parametro = parametro;
      this.historial = historial;
    } catch (error) {
      this.mensajeError = this.mensajeDe(error, 'No fue posible cargar el parámetro.');
    } finally {
      this.cargando = false;
      this.cdr.markForCheck();
    }
  }

  async publicar(solicitud: SolicitudPublicarVigencia): Promise<void> {
    this.mensajeError = '';
    this.mensajeExito = '';
    this.cdr.markForCheck();
    try {
      const impacto = await firstValueFrom(this.parametricas.obtenerImpacto(this.codigo));
      const confirmado = await firstValueFrom(
        this.modal.abrir<boolean, DatosConfirmacionPublicacion>(
          DialogoConfirmacionPublicacionComponent,
          {
            data: {
              codigo: this.codigo,
              vigenciaDesde: solicitud.vigencia_desde,
              impacto,
            },
          }
        ).closed
      );
      if (!confirmado) {
        return;
      }
      this.publicando = true;
      this.cdr.markForCheck();
      await firstValueFrom(this.parametricas.publicar(this.codigo, solicitud));
      this.mensajeExito = 'La vigencia quedó publicada.';
      await this.cargar();
    } catch (error) {
      this.mensajeError = this.mensajeDe(error, 'No fue posible publicar la vigencia.');
    } finally {
      this.publicando = false;
      this.cdr.markForCheck();
    }
  }

  trackVigencia(_indice: number, vigencia: VigenciaParametro): string {
    return vigencia.id;
  }

  private mensajeDe(error: unknown, respaldo: string): string {
    return error instanceof HttpErrorResponse ? mensajeErrorHttp(error) : respaldo;
  }
}
