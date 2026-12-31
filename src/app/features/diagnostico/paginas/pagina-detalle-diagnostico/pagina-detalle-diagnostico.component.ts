import { NgFor, NgIf } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { forkJoin, Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { AlertaComponent, BotonComponent } from '@app/shared';

import {
  DIAGNOSTICO_DESCARGAR,
  DIAGNOSTICO_EDITAR,
  DIAGNOSTICO_FINALIZAR,
} from '../../../../nucleo/auth/constantes-permisos';
import { ServicioAutenticacion } from '../../../../nucleo/auth/servicio-autenticacion';
import { dispararDescargaBlob } from '../../../archivos/utilidades/formato-archivo';
import { mensajeErrorHttp as mensajeErrorDescarga } from '../../../archivos/utilidades/mensaje-error-http';
import { ServicioReportesPdf } from '../../../reportes/servicios/servicio-reportes-pdf';
import { PanelMatrizDiagnosticoComponent } from '../../componentes/panel-matriz-diagnostico/panel-matriz-diagnostico.component';
import { PanelCumplimientoPhvaComponent } from '../../componentes/panel-cumplimiento-phva/panel-cumplimiento-phva.component';
import type {
  Autoevaluacion,
  CalificacionEstandar,
  EstandarMinimo,
  RespuestaCumplimientoPhva,
  ResultadoCalificacion,
} from '../../modelos';
import { ServicioAutoevaluaciones } from '../../servicios/servicio-autoevaluaciones';
import { ServicioEscrituraAutoevaluacion } from '../../servicios/servicio-escritura-autoevaluacion';
import { ServicioEstandaresMinimos } from '../../servicios/servicio-estandares-minimos';
import { construirFirmaCalificaciones } from '../../utilidades/construir-firma-calificaciones';
import { mensajeErrorHttp } from '../../utilidades/mensaje-error-http';

@Component({
  selector: 'app-pagina-detalle-diagnostico',
  standalone: true,
  imports: [
    NgFor,
    NgIf,
    RouterLink,
    AlertaComponent,
    BotonComponent,
    PanelMatrizDiagnosticoComponent,
    PanelCumplimientoPhvaComponent,
  ],
  providers: [ServicioEscrituraAutoevaluacion],
  templateUrl: './pagina-detalle-diagnostico.component.html',
  styleUrls: ['./pagina-detalle-diagnostico.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginaDetalleDiagnosticoComponent implements OnInit, OnDestroy {
  private readonly ruta = inject(ActivatedRoute);
  private readonly autoevaluacionesApi = inject(ServicioAutoevaluaciones);
  private readonly estandaresApi = inject(ServicioEstandaresMinimos);
  private readonly escritura = inject(ServicioEscrituraAutoevaluacion);
  private readonly autenticacion = inject(ServicioAutenticacion);
  private readonly reportesPdf = inject(ServicioReportesPdf);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly suscripciones = new Subscription();
  estandares: EstandarMinimo[] = [];
  cargando = true;
  soloLecturaQuery = false;
  descargandoEvaluacion = false;
  mensajeErrorDescarga = '';
  umbralPlanMejora: string | null = null;
  private mensajeCarga = '';

  get autoevaluacion(): Autoevaluacion | null {
    return this.escritura.autoevaluacion;
  }
  set autoevaluacion(valor: Autoevaluacion | null) {
    this.escritura.autoevaluacion = valor;
  }

  get calificaciones(): Record<string, CalificacionEstandar> {
    return this.escritura.calificaciones;
  }

  get guardandoIds(): string[] {
    return this.escritura.guardandoIds;
  }

  get finalizando(): boolean {
    return this.escritura.finalizando;
  }

  get mensajeError(): string {
    return this.escritura.mensajeError || this.mensajeCarga;
  }
  set mensajeError(valor: string) {
    this.mensajeCarga = valor;
    this.escritura.mensajeError = valor;
  }

  get puedeEscribir(): boolean {
    return this.autenticacion.tienePermiso(DIAGNOSTICO_EDITAR) && !this.soloLecturaQuery;
  }

  get puedeFinalizar(): boolean {
    return this.autenticacion.tienePermiso(DIAGNOSTICO_FINALIZAR) && !this.soloLecturaQuery;
  }

  get firmaCalificaciones(): string {
    return construirFirmaCalificaciones(this.calificaciones);
  }

  actualizarUmbral(cumplimiento: RespuestaCumplimientoPhva | null): void {
    this.umbralPlanMejora = cumplimiento?.umbral_plan_mejora ?? null;
    this.cdr.markForCheck();
  }

  get puedeDescargarEvaluacion(): boolean {
    return !!this.autoevaluacion?.puntaje_total && this.autenticacion.tienePermiso(DIAGNOSTICO_DESCARGAR);
  }

  ngOnInit(): void {
    this.soloLecturaQuery = this.ruta.snapshot.queryParamMap.get('soloLectura') === 'true';
    const id = this.ruta.snapshot.paramMap.get('id');
    if (!id) {
      this.cargando = false;
      this.mensajeError = 'No se indicó la autoevaluación.';
      return;
    }

    this.suscripciones.add(
      forkJoin({
        autoevaluacion: this.autoevaluacionesApi.obtenerPorId(id),
        estandares: this.estandaresApi.listar(),
      }).subscribe({
        next: ({ autoevaluacion, estandares }) => {
          this.escritura.establecer(autoevaluacion);
          this.estandares = estandares;
          this.cargando = false;
          this.cdr.markForCheck();
        },
        error: (error: unknown) => {
          this.cargando = false;
          this.mensajeError = mensajeErrorHttp(error);
          this.cdr.markForCheck();
        },
      })
    );
  }

  ngOnDestroy(): void {
    this.suscripciones.unsubscribe();
    this.escritura.destruir();
  }

  calificar(evento: {
    estandarId: string;
    resultado: ResultadoCalificacion;
    observaciones: string | null;
  }): void {
    this.escritura.calificar(evento);
  }

  cambiarObservaciones(evento: { estandarId: string; observaciones: string | null }): void {
    this.escritura.cambiarObservaciones(evento);
  }

  finalizar(): void {
    if (!this.puedeFinalizar) {
      return;
    }
    this.escritura.finalizar();
  }

  descargarEvaluacionInicial(): void {
    const id = this.autoevaluacion?.id;
    if (!id || !this.puedeDescargarEvaluacion || this.descargandoEvaluacion) {
      return;
    }
    this.descargandoEvaluacion = true;
    this.mensajeErrorDescarga = '';
    this.suscripciones.add(
      this.reportesPdf
        .descargarEvaluacionInicial(id)
        .pipe(
          finalize(() => {
            this.descargandoEvaluacion = false;
            this.cdr.markForCheck();
          })
        )
        .subscribe({
          next: ({ blob, nombre }) => dispararDescargaBlob(blob, nombre),
          error: (error: unknown) => {
            this.mensajeErrorDescarga = mensajeErrorDescarga(error);
            this.cdr.markForCheck();
          },
        })
    );
  }

  cerrarAlertaDescarga(): void {
    this.mensajeErrorDescarga = '';
    this.cdr.markForCheck();
  }
}
