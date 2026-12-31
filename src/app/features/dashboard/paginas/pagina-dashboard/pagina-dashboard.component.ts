import { NgFor, NgIf, NgTemplateOutlet } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';
import { FormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { NgIconComponent, provideIcons } from '@ng-icons/core';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

import {
  AlertaComponent,
  BotonComponent,
  CampoFormulario,
  ColumnaTabla,
  FormularioDinamicoComponent,
  ModalComponent,
  PasoEjecucion,
  ServicioLoader,
  ServicioModal,
  TablaComponent,
} from '@app/shared';

import {
  DIAGNOSTICO_VER,
  INICIO_DESCARGAR,
  PLANES_MEJORA_VER,
} from '../../../../nucleo/auth/constantes-permisos';
import { ServicioAutenticacion } from '../../../../nucleo/auth/servicio-autenticacion';
import { SiTienePermisoDirective } from '../../../../shared/directivas/si-tiene-permiso.directive';
import { ICONOS_SST } from '../../../../shared/iconos/iconos-sst';
import { dispararDescargaBlob } from '../../../archivos/utilidades/formato-archivo';
import { mensajeErrorHttp as mensajeErrorDescarga } from '../../../archivos/utilidades/mensaje-error-http';
import { PanelCumplimientoPhvaComponent } from '../../../diagnostico/componentes/panel-cumplimiento-phva/panel-cumplimiento-phva.component';
import type { Empresa, RespuestaCumplimientoPhva } from '../../../diagnostico/modelos';
import { ServicioAutoevaluaciones } from '../../../diagnostico/servicios/servicio-autoevaluaciones';
import { ServicioEmpresas } from '../../../diagnostico/servicios/servicio-empresas';
import { mensajeErrorHttp } from '../../../diagnostico/utilidades/mensaje-error-http';
import { seleccionarAutoevaluacionMasReciente } from '../../../diagnostico/utilidades/seleccionar-autoevaluacion-mas-reciente';
import { ServicioReportesPdf } from '../../../reportes/servicios/servicio-reportes-pdf';
import { BarrasDistribucionRiesgosComponent } from '../../componentes/barras-distribucion-riesgos/barras-distribucion-riesgos.component';
import { TarjetaResumenComponent } from '../../componentes/tarjeta-resumen/tarjeta-resumen.component';
import type {
  EstadoActividadHome,
  FilaActividadHome,
} from '../../modelos/fila-actividad-home.model';
import type {
  DistribucionRiesgos,
  IrrenunciableResumen,
  ResumenEjecutivo,
} from '../../modelos/resumen-ejecutivo.model';
import { ServicioResumenEjecutivo } from '../../servicios/servicio-resumen-ejecutivo';
import { ServicioResumenHome } from '../../servicios/servicio-resumen-home';

@Component({
  selector: 'app-pagina-dashboard',
  standalone: true,
  imports: [
    RouterLink,
    NgIf,
    NgFor,
    NgTemplateOutlet,
    NgIconComponent,
    FormsModule,
    SiTienePermisoDirective,
    TarjetaResumenComponent,
    BarrasDistribucionRiesgosComponent,
    BotonComponent,
    AlertaComponent,
    TablaComponent,
    FormularioDinamicoComponent,
    PanelCumplimientoPhvaComponent,
  ],
  providers: [provideIcons(ICONOS_SST)],
  templateUrl: './pagina-dashboard.component.html',
  styleUrls: ['./pagina-dashboard.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginaDashboardComponent implements OnInit, OnDestroy {
  readonly autenticacion = inject(ServicioAutenticacion);
  private readonly resumenHome = inject(ServicioResumenHome);
  private readonly resumenEjecutivo = inject(ServicioResumenEjecutivo);
  private readonly empresasApi = inject(ServicioEmpresas);
  private readonly autoevaluacionesApi = inject(ServicioAutoevaluaciones);
  private readonly reportesPdf = inject(ServicioReportesPdf);
  private readonly loader = inject(ServicioLoader);
  private readonly modal = inject(ServicioModal);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  actividad: FilaActividadHome[] = [];
  actividadCargando = false;
  alertaExitoVisible = false;
  mensajeAlerta = '';
  mensajeAccionRapida = '';
  mensajeFormularioDemo = '';
  mensajeLoaderDemo = '';
  mensajeAutoevaluacion = '';
  empresas: Empresa[] = [];
  empresaSeleccionadaId = '';
  autoevaluacionId: string | null = null;
  puntaje0312: string | number = '—';
  subtituloPuntaje0312 = 'Disponible al completar el diagnóstico';
  valorAutoevaluaciones: string | number = '—';
  subtituloAutoevaluaciones = 'Histórico de evaluaciones de la empresa';
  valorPlanes: string | number = '—';
  subtituloPlanes = 'Acciones derivadas de los resultados';
  distribucionRiesgos: DistribucionRiesgos = { I: 0, II: 0, III: 0, IV: 0 };
  irrenunciablesIncumplidos: IrrenunciableResumen[] = [];
  autoevaluacionAlertaId: string | null = null;
  autoevaluacionPlanId: string | null = null;
  mensajeErrorSelector = '';
  mensajeErrorReporte = '';
  descargandoReporteEjecutivo = false;

  private timers: ReturnType<typeof setTimeout>[] = [];
  private suscripcionCancelar: Subscription | null = null;
  private suscripcionEmpresas: Subscription | null = null;
  private suscripcionHistorico: Subscription | null = null;
  private suscripcionResumen: Subscription | null = null;
  private readonly suscripciones = new Subscription();
  private reintentoSelector: 'empresas' | 'historico' = 'empresas';

  readonly trackEmpresa = (_indice: number, empresa: Empresa): string => empresa.id;

  get nombresPerfiles(): string {
    return this.autenticacion.nombresPerfiles();
  }

  get puedeVerDiagnostico(): boolean {
    return this.autenticacion.tienePermiso(DIAGNOSTICO_VER);
  }

  get puedeVerPlanes(): boolean {
    return this.autenticacion.tienePermiso(PLANES_MEJORA_VER);
  }

  get puedeDescargarReporte(): boolean {
    return this.autenticacion.tienePermiso(INICIO_DESCARGAR);
  }

  get mensajeIrrenunciables(): string {
    return this.irrenunciablesIncumplidos
      .map((item) => `${item.numeral} ${item.descripcion}`)
      .join('. ');
  }

  readonly columnasActividad: ColumnaTabla<FilaActividadHome>[] = [
    { clave: 'fecha', encabezado: 'Fecha', ordenable: true },
    { clave: 'evento', encabezado: 'Evento' },
    {
      clave: 'estado',
      encabezado: 'Estado',
      plantilla: (fila) => this.etiquetaEstado(fila.estado),
    },
  ];

  readonly trackActividad = (item: FilaActividadHome): string => item.id;

  readonly camposDemo: CampoFormulario[] = [
    {
      nombre: 'correo',
      tipo: 'texto',
      etiqueta: 'Correo de contacto',
      requerido: true,
      placeholder: 'nombre@empresa.com',
      validadores: [Validators.email],
    },
    {
      nombre: 'rol',
      tipo: 'selector',
      etiqueta: 'Rol preferido',
      requerido: true,
      opciones: [
        { valor: 'AUDITOR_SST', etiqueta: 'Auditor SST' },
        { valor: 'CONSULTA', etiqueta: 'Consulta' },
      ],
    },
    {
      nombre: 'recibirAvisos',
      tipo: 'checkbox',
      etiqueta: 'Recibir avisos del sistema',
    },
  ];

  ngOnInit(): void {
    this.actividad = this.resumenHome.obtenerActividad();
    this.cargarEmpresas();
  }

  ngOnDestroy(): void {
    this.limpiarTimers();
    this.suscripcionCancelar?.unsubscribe();
    this.suscripciones.unsubscribe();
  }

  abrirComoEmpezar(): void {
    this.modal.abrir(ModalComponent, {
      data: {
        titulo: '¿Cómo empezar?',
        cerrable: true,
        mensaje:
          'Usa Inicio para revisar el cumplimiento PHVA de la última autoevaluación. En Diagnóstico recorres la matriz de estándares mínimos de la Res. 0312. Los planes de mejora se habilitarán en próximos entregables.',
      },
    });
  }

  actualizarResumen(): void {
    this.limpiarTimers();
    this.suscripcionCancelar?.unsubscribe();
    this.alertaExitoVisible = false;
    this.actividadCargando = true;
    this.cdr.markForCheck();

    const pasos: PasoEjecucion[] = [
      { id: 'sincronizar', etiqueta: 'Sincronizar sesión', estado: 'activo' },
      { id: 'recopilar', etiqueta: 'Recopilar actividad', estado: 'pendiente' },
      { id: 'actualizar', etiqueta: 'Actualizar resumen', estado: 'pendiente' },
    ];

    this.loader.mostrar({
      titulo: 'Actualizando resumen…',
      mensaje: 'Preparando la vista de inicio.',
      cancelable: true,
      progreso: 0,
      pasos,
    });

    this.suscripcionCancelar = this.loader.alCancelar$.subscribe(() => {
      this.limpiarTimers();
      this.actividadCargando = false;
      this.cdr.markForCheck();
    });

    const secuencia: Array<{
      delay: number;
      id: string;
      estado: PasoEjecucion['estado'];
      progreso: number;
      activarSiguiente?: string;
    }> = [
      {
        delay: 400,
        id: 'sincronizar',
        estado: 'completado',
        progreso: 35,
        activarSiguiente: 'recopilar',
      },
      {
        delay: 800,
        id: 'recopilar',
        estado: 'completado',
        progreso: 70,
        activarSiguiente: 'actualizar',
      },
      { delay: 1200, id: 'actualizar', estado: 'completado', progreso: 100 },
    ];

    for (const paso of secuencia) {
      this.timers.push(
        setTimeout(() => {
          this.loader.actualizarPaso(paso.id, paso.estado);
          if (paso.activarSiguiente) {
            this.loader.actualizarPaso(paso.activarSiguiente, 'activo');
          }
          this.loader.actualizar({ progreso: paso.progreso });
        }, paso.delay)
      );
    }

    this.timers.push(
      setTimeout(() => {
        this.actividad = this.resumenHome.refrescarActividad();
        this.loader.ocultar();
        this.actividadCargando = false;
        this.alertaExitoVisible = true;
        this.mensajeAlerta = 'Resumen de inicio actualizado correctamente.';
        this.cdr.markForCheck();
        this.suscripcionCancelar?.unsubscribe();
        this.suscripcionCancelar = null;
      }, 1600)
    );
  }

  mostrarNuevaAutoevaluacion(): void {
    void this.router.navigate(['/diagnostico']);
  }

  descargarReporteEjecutivo(): void {
    if (!this.puedeDescargarReporte || !this.empresaSeleccionadaId || this.descargandoReporteEjecutivo) {
      return;
    }
    this.descargandoReporteEjecutivo = true;
    this.mensajeErrorReporte = '';
    this.suscripciones.add(
      this.reportesPdf
        .descargarReporteEjecutivo(this.empresaSeleccionadaId)
        .pipe(
          finalize(() => {
            this.descargandoReporteEjecutivo = false;
            this.cdr.markForCheck();
          })
        )
        .subscribe({
          next: ({ blob, nombre }) => dispararDescargaBlob(blob, nombre),
          error: (error: unknown) => {
            this.mensajeErrorReporte = mensajeErrorDescarga(error);
            this.cdr.markForCheck();
          },
        })
    );
  }

  cerrarAlertaReporte(): void {
    this.mensajeErrorReporte = '';
    this.cdr.markForCheck();
  }

  seleccionarEmpresa(empresaId: string): void {
    this.empresaSeleccionadaId = empresaId;
    this.autoevaluacionId = null;
    this.puntaje0312 = '—';
    this.subtituloPuntaje0312 = 'Disponible al completar el diagnóstico';
    this.mensajeErrorSelector = '';
    this.suscripcionHistorico?.unsubscribe();
    this.suscripcionHistorico = null;
    this.suscripcionResumen?.unsubscribe();
    this.suscripcionResumen = null;
    this.restaurarTarjetasResumen();
    if (!empresaId) {
      this.cdr.markForCheck();
      return;
    }

    this.reintentoSelector = 'historico';
    if (this.puedeVerDiagnostico) {
      this.suscripcionHistorico = this.autoevaluacionesApi.listarPorEmpresa(empresaId).subscribe({
        next: (items) => {
          this.autoevaluacionId = seleccionarAutoevaluacionMasReciente(items)?.id ?? null;
          this.cdr.markForCheck();
        },
        error: (error: unknown) => {
          this.autoevaluacionId = null;
          this.mensajeErrorSelector = mensajeErrorHttp(error);
          this.cdr.markForCheck();
        },
      });
      this.suscripciones.add(this.suscripcionHistorico);
    }
    this.suscripcionResumen = this.resumenEjecutivo.obtener(empresaId).subscribe({
      next: (resumen) => {
        if (resumen.empresa_id !== this.empresaSeleccionadaId) {
          return;
        }
        this.aplicarResumen(resumen);
        this.cdr.markForCheck();
      },
      error: (error: unknown) => {
        if (empresaId !== this.empresaSeleccionadaId) {
          return;
        }
        this.restaurarTarjetasResumen();
        this.mensajeErrorSelector = mensajeErrorHttp(error);
        this.cdr.markForCheck();
      },
    });
    this.suscripciones.add(this.suscripcionResumen);
  }

  reintentarSelector(): void {
    if (this.reintentoSelector === 'historico' && this.empresaSeleccionadaId) {
      this.seleccionarEmpresa(this.empresaSeleccionadaId);
      return;
    }
    this.cargarEmpresas();
  }

  alCargarCumplimiento(datos: RespuestaCumplimientoPhva | null): void {
    if (!datos) {
      this.puntaje0312 = '—';
      this.subtituloPuntaje0312 = 'Disponible al completar el diagnóstico';
      this.cdr.markForCheck();
      return;
    }
    this.puntaje0312 = `${datos.puntaje_total} %`;
    this.subtituloPuntaje0312 = datos.requiere_plan_mejora
      ? 'Requiere plan de mejora'
      : 'Cumple el umbral de la Res. 0312';
    this.cdr.markForCheck();
  }

  mostrarAccionRapida(): void {
    this.mensajeAccionRapida = 'Las acciones rápidas estarán disponibles próximamente.';
    this.cdr.markForCheck();
  }

  alEnviarDemo(valores: Record<string, unknown>): void {
    this.mensajeFormularioDemo = `Formulario demo enviado: ${JSON.stringify(valores)}`;
    this.cdr.markForCheck();
  }

  simularEjecucion(): void {
    this.limpiarTimers();
    this.suscripcionCancelar?.unsubscribe();
    this.mensajeLoaderDemo = '';

    const pasos: PasoEjecucion[] = [
      { id: 'validar', etiqueta: 'Validar entrada', estado: 'activo' },
      { id: 'analizar', etiqueta: 'Analizar evidencias', estado: 'pendiente' },
      { id: 'calcular', etiqueta: 'Calcular puntaje', estado: 'pendiente' },
    ];

    this.loader.mostrar({
      titulo: 'Simulación QA…',
      mensaje: 'Herramienta de componentes (SP-241).',
      cancelable: true,
      progreso: 0,
      pasos,
    });

    this.suscripcionCancelar = this.loader.alCancelar$.subscribe(() => {
      this.limpiarTimers();
      this.mensajeLoaderDemo = 'Ejecución simulada cancelada.';
      this.cdr.markForCheck();
    });

    this.timers.push(
      setTimeout(() => {
        this.loader.actualizarPaso('validar', 'completado');
        this.loader.actualizarPaso('analizar', 'activo');
        this.loader.actualizar({ progreso: 40 });
      }, 400)
    );
    this.timers.push(
      setTimeout(() => {
        this.loader.actualizarPaso('analizar', 'completado');
        this.loader.actualizarPaso('calcular', 'activo');
        this.loader.actualizar({ progreso: 80 });
      }, 800)
    );
    this.timers.push(
      setTimeout(() => {
        this.loader.actualizarPaso('calcular', 'completado');
        this.loader.actualizar({ progreso: 100 });
        this.loader.ocultar();
        this.mensajeLoaderDemo = 'Ejecución simulada completada.';
        this.cdr.markForCheck();
        this.suscripcionCancelar?.unsubscribe();
        this.suscripcionCancelar = null;
      }, 1200)
    );
  }

  cerrarAlertaExito(): void {
    this.alertaExitoVisible = false;
  }

  private restaurarTarjetasResumen(): void {
    this.valorAutoevaluaciones = '—';
    this.subtituloAutoevaluaciones = 'Histórico de evaluaciones de la empresa';
    this.valorPlanes = '—';
    this.subtituloPlanes = 'Acciones derivadas de los resultados';
    this.distribucionRiesgos = { I: 0, II: 0, III: 0, IV: 0 };
    this.irrenunciablesIncumplidos = [];
    this.autoevaluacionAlertaId = null;
    this.autoevaluacionPlanId = null;
  }

  private aplicarResumen(resumen: ResumenEjecutivo): void {
    this.distribucionRiesgos = { ...resumen.distribucion_riesgos };
    const incumplidos = resumen.autoevaluacion_id
      ? resumen.irrenunciables.filter((item) => item.resultado === 'NO_CUMPLE')
      : [];
    this.irrenunciablesIncumplidos = incumplidos;
    this.autoevaluacionAlertaId = incumplidos.length > 0 ? resumen.autoevaluacion_id : null;
    this.autoevaluacionPlanId = resumen.autoevaluacion_id;
    this.valorAutoevaluaciones = resumen.cantidad_autoevaluaciones;
    this.subtituloAutoevaluaciones = 'Histórico de evaluaciones de la empresa';
    if (resumen.cantidad_autoevaluaciones === 0) {
      this.valorPlanes = '—';
      this.subtituloPlanes = 'Aún no hay autoevaluación';
      return;
    }
    this.valorPlanes = resumen.requiere_plan_mejora ? 'Sí' : 'No';
    this.subtituloPlanes = 'Acciones derivadas de los resultados';
  }

  private etiquetaEstado(estado: EstadoActividadHome): string {
    switch (estado) {
      case 'completado':
        return 'Completado';
      case 'en_curso':
        return 'En curso';
      default:
        return 'Pendiente';
    }
  }

  private limpiarTimers(): void {
    for (const t of this.timers) {
      clearTimeout(t);
    }
    this.timers = [];
  }

  private cargarEmpresas(): void {
    this.reintentoSelector = 'empresas';
    this.mensajeErrorSelector = '';
    this.suscripcionEmpresas?.unsubscribe();
    this.suscripcionEmpresas = this.empresasApi.listar().subscribe({
      next: (empresas) => {
        this.empresas = empresas;
        if (empresas[0] && !this.empresaSeleccionadaId) {
          this.seleccionarEmpresa(empresas[0].id);
        }
        this.cdr.markForCheck();
      },
      error: (error: unknown) => {
        this.empresas = [];
        this.autoevaluacionId = null;
        this.mensajeErrorSelector = mensajeErrorHttp(error);
        this.cdr.markForCheck();
      },
    });
    this.suscripciones.add(this.suscripcionEmpresas);
  }
}
