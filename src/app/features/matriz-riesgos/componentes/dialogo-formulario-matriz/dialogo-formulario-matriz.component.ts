import { NgFor, NgIf } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';

import { AlertaComponent, BotonComponent } from '@app/shared';

import { mensajeErrorHttp } from '../../../archivos/utilidades/mensaje-error-http';
import { ServicioParametricas } from '../../../parametricas/servicios/servicio-parametricas';
import type {
  ClasificacionPeligro,
  NivelConsecuencia,
  NivelDeficiencia,
  NivelExposicion,
  RespuestaErrorApi,
  ResultadoCalculoGtc45,
  SolicitudControl,
  SolicitudEvaluacion,
  SolicitudPeligro,
  SolicitudProcesoActividad,
  TipoControl,
} from '../../modelos';
import { ServicioAsistenciaRiesgo } from '../../servicios/servicio-asistencia-riesgo';
import { ServicioCalculoRiesgoGtc45 } from '../../servicios/servicio-calculo-riesgo-gtc45';
import { construirEscalasGtc45 } from '../../utilidades/construir-escalas-gtc45';
import { SemaforoRiesgoComponent } from '../semaforo-riesgo/semaforo-riesgo.component';

const TEXTO_CON_CONTENIDO = Validators.pattern(/\S/);

export type TipoFormularioMatriz = 'proceso' | 'peligro' | 'evaluacion' | 'control';

export interface DatosFormularioMatriz {
  tipo: TipoFormularioMatriz;
  titulo: string;
  valores?: Record<string, unknown>;
  cantidadControles?: number;
  peligroId?: string;
  puedeSugerir?: boolean;
}

export type ResultadoFormularioMatriz =
  | SolicitudProcesoActividad
  | SolicitudPeligro
  | SolicitudEvaluacion
  | SolicitudControl;

@Component({
  selector: 'app-dialogo-formulario-matriz',
  standalone: true,
  imports: [
    NgFor,
    NgIf,
    ReactiveFormsModule,
    AlertaComponent,
    BotonComponent,
    SemaforoRiesgoComponent,
  ],
  templateUrl: './dialogo-formulario-matriz.component.html',
  styleUrls: ['./dialogo-formulario-matriz.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DialogoFormularioMatrizComponent implements OnInit {
  readonly datos = inject<DatosFormularioMatriz>(DIALOG_DATA);
  private readonly dialogo = inject(
    DialogRef<ResultadoFormularioMatriz | undefined, DialogoFormularioMatrizComponent>,
  );
  private readonly calculo = inject(ServicioCalculoRiesgoGtc45);
  private readonly asistencia = inject(ServicioAsistenciaRiesgo);
  private readonly parametricas = inject(ServicioParametricas);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly clasificaciones: Array<{ valor: ClasificacionPeligro; etiqueta: string }> = [
    { valor: 'BIOLOGICO', etiqueta: 'Biológico' },
    { valor: 'FISICO', etiqueta: 'Físico' },
    { valor: 'QUIMICO', etiqueta: 'Químico' },
    { valor: 'PSICOSOCIAL', etiqueta: 'Psicosocial' },
    { valor: 'BIOMECANICO', etiqueta: 'Biomecánico' },
    { valor: 'CONDICIONES_SEGURIDAD', etiqueta: 'Condiciones de seguridad' },
    { valor: 'FENOMENOS_NATURALES', etiqueta: 'Fenómenos naturales' },
  ];

  readonly tiposControl: Array<{ valor: TipoControl; etiqueta: string }> = [
    { valor: 'ELIMINACION', etiqueta: 'Eliminación' },
    { valor: 'SUSTITUCION', etiqueta: 'Sustitución' },
    { valor: 'INGENIERIA', etiqueta: 'Control de ingeniería' },
    { valor: 'ADMINISTRATIVO', etiqueta: 'Control administrativo' },
    { valor: 'EPP', etiqueta: 'Equipo de protección personal (EPP)' },
  ];

  ndValidos: number[] = [];
  neValidos: number[] = [];
  ncValidos: number[] = [];

  preview: ResultadoCalculoGtc45 | null = null;
  justificacionSugerencia = '';
  sugerenciaPendiente = false;
  pidiendoSugerencia = false;
  mensajeErrorSugerencia = '';
  cargandoEscalas = false;
  mensajeErrorEscalas = '';

  get puedePedirSugerencia(): boolean {
    return (
      this.datos.tipo === 'evaluacion' &&
      !!this.datos.peligroId &&
      this.datos.puedeSugerir === true
    );
  }

  readonly formulario = new FormGroup({
    nombre: new FormControl(this.texto('nombre'), {
      nonNullable: true,
      validators: [Validators.required, TEXTO_CON_CONTENIDO, Validators.maxLength(150)],
    }),
    es_rutinaria: new FormControl(this.booleano('es_rutinaria'), { nonNullable: true }),
    zona_lugar: new FormControl(this.texto('zona_lugar'), {
      nonNullable: true,
      validators: [Validators.maxLength(150)],
    }),
    clasificacion: new FormControl(
      (this.texto('clasificacion') || 'FISICO') as ClasificacionPeligro,
      { nonNullable: true },
    ),
    descripcion: new FormControl(this.texto('descripcion'), {
      nonNullable: true,
      validators: [Validators.required, TEXTO_CON_CONTENIDO],
    }),
    efectos_posibles: new FormControl(this.texto('efectos_posibles'), {
      nonNullable: true,
    }),
    nivel_deficiencia: new FormControl(this.numero('nivel_deficiencia', 2), {
      nonNullable: true,
      validators: [Validators.required],
    }),
    nivel_exposicion: new FormControl(this.numero('nivel_exposicion', 2), {
      nonNullable: true,
      validators: [Validators.required],
    }),
    nivel_consecuencia: new FormControl(this.numero('nivel_consecuencia', 10), {
      nonNullable: true,
      validators: [Validators.required],
    }),
    tipo_control: new FormControl((this.texto('tipo') || 'INGENIERIA') as TipoControl, {
      nonNullable: true,
    }),
  });

  constructor() {
    if (this.datos.tipo === 'evaluacion') {
      this.formulario.valueChanges.pipe(takeUntilDestroyed()).subscribe(() => {
        this.actualizarPreview();
        this.cdr.markForCheck();
      });
    }
  }

  ngOnInit(): void {
    if (this.datos.tipo === 'evaluacion') {
      this.cargarEscalas();
    }
  }

  get advertirEppUnico(): boolean {
    return (
      this.datos.tipo === 'control' &&
      this.formulario.controls.tipo_control.value === 'EPP' &&
      (this.datos.cantidadControles ?? 0) === 0
    );
  }

  pedirSugerencia(): void {
    if (!this.puedePedirSugerencia || !this.datos.peligroId) {
      return;
    }
    this.pidiendoSugerencia = true;
    this.mensajeErrorSugerencia = '';
    this.asistencia.sugerirValoracion(this.datos.peligroId).subscribe({
      next: (sugerencia) => {
        this.formulario.patchValue({
          nivel_deficiencia: sugerencia.nivel_deficiencia,
          nivel_exposicion: sugerencia.nivel_exposicion,
          nivel_consecuencia: sugerencia.nivel_consecuencia,
        });
        this.justificacionSugerencia = sugerencia.justificacion;
        this.sugerenciaPendiente = true;
        this.pidiendoSugerencia = false;
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        const respuesta = error.error as Partial<RespuestaErrorApi> | null;
        this.mensajeErrorSugerencia =
          respuesta?.mensaje ??
          (error.status === 0
            ? 'No fue posible conectar con el backend.'
            : 'No fue posible obtener la sugerencia.');
        this.pidiendoSugerencia = false;
        this.cdr.markForCheck();
      },
    });
  }

  guardar(): void {
    this.activarValidadoresDelTipo();
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valor = this.formulario.getRawValue();
    let resultado: ResultadoFormularioMatriz;

    switch (this.datos.tipo) {
      case 'proceso':
        resultado = {
          nombre: valor.nombre.trim(),
          es_rutinaria: valor.es_rutinaria,
          zona_lugar: valor.zona_lugar.trim() || null,
        };
        break;
      case 'peligro':
        resultado = {
          clasificacion: valor.clasificacion,
          descripcion: valor.descripcion.trim(),
          efectos_posibles: valor.efectos_posibles.trim() || null,
        };
        break;
      case 'evaluacion':
        resultado = {
          nivel_deficiencia: Number(valor.nivel_deficiencia) as NivelDeficiencia,
          nivel_exposicion: Number(valor.nivel_exposicion) as NivelExposicion,
          nivel_consecuencia: Number(valor.nivel_consecuencia) as NivelConsecuencia,
        };
        break;
      case 'control':
        resultado = {
          tipo: valor.tipo_control,
          descripcion: valor.descripcion.trim(),
        };
        break;
    }

    this.dialogo.close(resultado);
  }

  cancelar(): void {
    this.dialogo.close(undefined);
  }

  private cargarEscalas(): void {
    this.cargandoEscalas = true;
    this.mensajeErrorEscalas = '';
    this.calculo.limpiarEscalas();
    this.preview = null;
    this.cdr.markForCheck();
    this.parametricas.listarVigentes('GTC45').subscribe({
      next: (vigentes) => {
        try {
          const escalas = construirEscalasGtc45(vigentes);
          this.calculo.cargarEscalas(escalas);
          this.ndValidos = escalas.nd;
          this.neValidos = escalas.ne;
          this.ncValidos = escalas.nc;
          this.actualizarPreview();
        } catch (error) {
          this.mensajeErrorEscalas =
            error instanceof Error
              ? error.message
              : 'No fue posible leer las escalas GTC 45 vigentes.';
          this.preview = null;
        }
        this.cargandoEscalas = false;
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        this.mensajeErrorEscalas = mensajeErrorHttp(error);
        this.preview = null;
        this.cargandoEscalas = false;
        this.cdr.markForCheck();
      },
    });
  }

  private actualizarPreview(): void {
    const valor = this.formulario.getRawValue();
    this.preview = this.calculo.calcular(
      Number(valor.nivel_deficiencia),
      Number(valor.nivel_exposicion),
      Number(valor.nivel_consecuencia),
    );
  }

  private activarValidadoresDelTipo(): void {
    this.formulario.controls.nombre.clearValidators();
    this.formulario.controls.descripcion.clearValidators();
    if (this.datos.tipo === 'proceso') {
      this.formulario.controls.nombre.setValidators([
        Validators.required,
        TEXTO_CON_CONTENIDO,
        Validators.maxLength(150),
      ]);
    }
    if (this.datos.tipo === 'peligro' || this.datos.tipo === 'control') {
      this.formulario.controls.descripcion.setValidators([
        Validators.required,
        TEXTO_CON_CONTENIDO,
      ]);
    }
    this.formulario.controls.nombre.updateValueAndValidity();
    this.formulario.controls.descripcion.updateValueAndValidity();
  }

  private texto(campo: string): string {
    const valor = this.datos.valores?.[campo];
    return typeof valor === 'string' ? valor : '';
  }

  private numero(campo: string, porDefecto: number): number {
    const valor = this.datos.valores?.[campo];
    return typeof valor === 'number' ? valor : porDefecto;
  }

  private booleano(campo: string): boolean {
    return this.datos.valores?.[campo] === true;
  }
}
