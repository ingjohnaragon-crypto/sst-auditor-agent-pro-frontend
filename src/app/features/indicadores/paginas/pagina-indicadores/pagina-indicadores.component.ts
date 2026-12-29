import { NgIf } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { AlertaComponent, BotonComponent } from '@app/shared';

import { ROLES_ESCRITURA_SST } from '../../../../nucleo/auth/constantes-roles';
import { ServicioAutenticacion } from '../../../../nucleo/auth/servicio-autenticacion';
import { mensajeErrorHttp } from '../../../archivos/utilidades/mensaje-error-http';
import { SelectorEmpresaComponent } from '../../../diagnostico/componentes/selector-empresa/selector-empresa.component';
import type { Empresa } from '../../../diagnostico/modelos';
import { ServicioEmpresas } from '../../../diagnostico/servicios/servicio-empresas';
import { HistoricoIndicadoresComponent } from '../../componentes/historico-indicadores/historico-indicadores.component';
import { ResultadoIndicadoresComponent } from '../../componentes/resultado-indicadores/resultado-indicadores.component';
import type {
  RespuestaIndicadores,
  RespuestaPeriodoIndicador,
  SentidoMeta,
  SolicitudCalcularIndicadores,
  SolicitudGuardarPeriodoIndicador,
} from '../../modelos';
import { ServicioIndicadores } from '../../servicios/servicio-indicadores';

@Component({
  selector: 'app-pagina-indicadores',
  standalone: true,
  imports: [
    NgIf,
    ReactiveFormsModule,
    AlertaComponent,
    BotonComponent,
    SelectorEmpresaComponent,
    ResultadoIndicadoresComponent,
    HistoricoIndicadoresComponent,
  ],
  templateUrl: './pagina-indicadores.component.html',
  styleUrls: ['./pagina-indicadores.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginaIndicadoresComponent implements OnInit, OnDestroy {
  private readonly empresasApi = inject(ServicioEmpresas);
  private readonly indicadoresApi = inject(ServicioIndicadores);
  private readonly autenticacion = inject(ServicioAutenticacion);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly fb = inject(FormBuilder);
  private readonly suscripciones = new Subscription();

  empresas: Empresa[] = [];
  historico: RespuestaPeriodoIndicador[] = [];
  resultado: RespuestaIndicadores | null = null;
  empresaSeleccionadaId = '';
  cargandoEmpresas = false;
  cargandoHistorico = false;
  calculando = false;
  guardando = false;
  mensajeError = '';
  mensajeExito = '';

  readonly formulario = this.fb.nonNullable.group({
    anio: [new Date().getFullYear(), [Validators.required, Validators.min(1900)]],
    mes: [new Date().getMonth() + 1, [Validators.required, Validators.min(1), Validators.max(12)]],
    numero_accidentes: [0, [Validators.required, Validators.min(0)]],
    dias_incapacidad: [0, [Validators.required, Validators.min(0)]],
    dias_cargados: [0, [Validators.required, Validators.min(0)]],
    horas_trabajadas: [0, [Validators.required, Validators.min(0.01)]],
    periodos_transcurridos: [
      new Date().getMonth() + 1,
      [Validators.required, Validators.min(1)],
    ],
    periodos_totales: [12, [Validators.required, Validators.min(1)]],
    meta_frecuencia: [0, [Validators.required, Validators.min(0)]],
    sentido_frecuencia: ['MINIMIZAR' as SentidoMeta, Validators.required],
    meta_severidad: [0, [Validators.required, Validators.min(0)]],
    sentido_severidad: ['MINIMIZAR' as SentidoMeta, Validators.required],
  });

  get puedeEscribir(): boolean {
    const rol = this.autenticacion.usuarioActual()?.rol;
    return !!rol && ROLES_ESCRITURA_SST.includes(rol);
  }

  get puedeCapturar(): boolean {
    return this.puedeEscribir && !!this.empresaSeleccionadaId;
  }

  ngOnInit(): void {
    this.sincronizarEstadoFormulario();
    this.cargarEmpresas();
  }

  ngOnDestroy(): void {
    this.suscripciones.unsubscribe();
  }

  cargarEmpresas(): void {
    this.cargandoEmpresas = true;
    this.mensajeError = '';
    this.suscripciones.add(
      this.empresasApi
        .listar()
        .pipe(
          finalize(() => {
            this.cargandoEmpresas = false;
            this.cdr.markForCheck();
          })
        )
        .subscribe({
          next: (empresas) => {
            this.empresas = empresas;
            if (empresas.length === 1) {
              this.seleccionarEmpresa(empresas[0].id);
            }
          },
          error: (error: HttpErrorResponse) => this.mostrarError(error),
        })
    );
  }

  seleccionarEmpresa(empresaId: string): void {
    this.empresaSeleccionadaId = empresaId;
    this.resultado = null;
    this.historico = [];
    this.mensajeError = '';
    this.mensajeExito = '';
    if (empresaId) {
      this.cargarHistorico();
    }
    this.sincronizarEstadoFormulario();
    this.cdr.markForCheck();
  }

  calcular(): void {
    if (!this.puedeEscribir) {
      return;
    }
    if (!this.empresaSeleccionadaId) {
      this.mensajeError = 'Selecciona una empresa para calcular los indicadores.';
      this.cdr.markForCheck();
      return;
    }
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.mensajeError = this.mensajeValidacion();
      this.cdr.markForCheck();
      return;
    }
    this.calculando = true;
    this.mensajeError = '';
    this.mensajeExito = '';
    this.suscripciones.add(
      this.indicadoresApi
        .calcular(this.empresaSeleccionadaId, this.solicitudCalculo())
        .pipe(
          finalize(() => {
            this.calculando = false;
            this.cdr.markForCheck();
          })
        )
        .subscribe({
          next: (resultado) => {
            this.resultado = resultado;
          },
          error: (error: HttpErrorResponse) => this.mostrarError(error),
        })
    );
  }

  guardar(): void {
    if (!this.puedeEscribir) {
      return;
    }
    if (!this.empresaSeleccionadaId) {
      this.mensajeError = 'Selecciona una empresa para guardar el período.';
      this.cdr.markForCheck();
      return;
    }
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.mensajeError = this.mensajeValidacion();
      this.cdr.markForCheck();
      return;
    }
    this.guardando = true;
    this.mensajeError = '';
    this.mensajeExito = '';
    const historicoPrevio = this.historico;
    this.suscripciones.add(
      this.indicadoresApi
        .guardar(this.empresaSeleccionadaId, this.solicitudGuardado())
        .pipe(
          finalize(() => {
            this.guardando = false;
            this.cdr.markForCheck();
          })
        )
        .subscribe({
          next: (periodo) => {
            this.resultado = periodo;
            this.mensajeExito = 'Período guardado.';
            this.cargarHistorico();
          },
          error: (error: HttpErrorResponse) => {
            this.historico = historicoPrevio;
            this.mostrarError(error);
          },
        })
    );
  }

  private cargarHistorico(): void {
    if (!this.empresaSeleccionadaId) {
      return;
    }
    const empresaId = this.empresaSeleccionadaId;
    this.cargandoHistorico = true;
    this.suscripciones.add(
      this.indicadoresApi
        .listar(empresaId)
        .pipe(
          finalize(() => {
            this.cargandoHistorico = false;
            this.cdr.markForCheck();
          })
        )
        .subscribe({
          next: (periodos) => {
            if (this.empresaSeleccionadaId === empresaId) {
              this.historico = periodos;
            }
          },
          error: (error: HttpErrorResponse) => this.mostrarError(error),
        })
    );
  }

  private solicitudCalculo(): SolicitudCalcularIndicadores {
    const valor = this.formulario.getRawValue();
    return {
      numero_accidentes: Number(valor.numero_accidentes),
      dias_incapacidad: Number(valor.dias_incapacidad),
      dias_cargados: Number(valor.dias_cargados),
      horas_trabajadas: Number(valor.horas_trabajadas),
      periodos_transcurridos: Number(valor.periodos_transcurridos),
      periodos_totales: Number(valor.periodos_totales),
      meta_frecuencia: Number(valor.meta_frecuencia),
      sentido_frecuencia: valor.sentido_frecuencia,
      meta_severidad: Number(valor.meta_severidad),
      sentido_severidad: valor.sentido_severidad,
    };
  }

  private solicitudGuardado(): SolicitudGuardarPeriodoIndicador {
    const valor = this.formulario.getRawValue();
    return {
      ...this.solicitudCalculo(),
      anio: Number(valor.anio),
      mes: Number(valor.mes),
    };
  }

  private sincronizarEstadoFormulario(): void {
    if (this.puedeCapturar) {
      this.formulario.enable({ emitEvent: false });
      return;
    }
    this.formulario.disable({ emitEvent: false });
  }

  private mensajeValidacion(): string {
    const controles = this.formulario.controls;
    if (controles.horas_trabajadas.invalid) {
      return 'Las horas trabajadas deben ser mayores que 0.';
    }
    if (controles.periodos_transcurridos.invalid || controles.periodos_totales.invalid) {
      return 'Los períodos transcurridos y totales deben ser mayores que 0.';
    }
    if (controles.mes.invalid) {
      return 'El mes debe estar entre 1 y 12.';
    }
    if (controles.anio.invalid) {
      return 'El año debe ser 1900 o posterior.';
    }
    return 'Revisa los datos del período antes de calcular.';
  }

  private mostrarError(error: HttpErrorResponse): void {
    this.mensajeError = mensajeErrorHttp(error);
    this.cdr.markForCheck();
  }
}
