import { NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  EventEmitter,
  Input,
  OnInit,
  Output,
  inject,
} from '@angular/core';

import {
  type Autoevaluacion,
  type CalificacionEstandar,
  type CicloPhva,
  type EstandarMinimo,
  type ResultadoCalificacion,
  TOTAL_ESTANDARES_MINIMOS,
} from '../../modelos';
import {
  avancesPorFase,
  primeraFaseIncompleta,
  ultimaFaseConItems,
  type AvanceFasePhva,
} from '../../utilidades/avance-por-ciclo';
import { PLANES_MEJORA_VER } from '../../../../nucleo/auth/constantes-permisos';
import { ServicioAutenticacion } from '../../../../nucleo/auth/servicio-autenticacion';
import { agruparEstandaresPorCiclo } from '../../utilidades/agrupar-estandares-por-ciclo';
import { BarraAvanceDiagnosticoComponent } from '../barra-avance-diagnostico/barra-avance-diagnostico.component';
import { BotonFinalizarDiagnosticoComponent } from '../boton-finalizar-diagnostico/boton-finalizar-diagnostico.component';
import { CabeceraDiagnosticoComponent } from '../cabecera-diagnostico/cabecera-diagnostico.component';
import { GrupoPhvaComponent } from '../grupo-phva/grupo-phva.component';
import { NavegadorFasesPhvaComponent } from '../navegador-fases-phva/navegador-fases-phva.component';
import { ResultadoFinalizacionComponent } from '../resultado-finalizacion/resultado-finalizacion.component';

@Component({
  selector: 'app-panel-matriz-diagnostico',
  standalone: true,
  imports: [
    NgIf,
    RouterLink,
    CabeceraDiagnosticoComponent,
    BarraAvanceDiagnosticoComponent,
    NavegadorFasesPhvaComponent,
    GrupoPhvaComponent,
    ResultadoFinalizacionComponent,
    BotonFinalizarDiagnosticoComponent,
  ],
  templateUrl: './panel-matriz-diagnostico.component.html',
  styleUrls: ['./panel-matriz-diagnostico.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PanelMatrizDiagnosticoComponent implements OnInit {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly autenticacion = inject(ServicioAutenticacion);
  @Input() estandares: EstandarMinimo[] = [];
  @Input() calificaciones: Record<string, CalificacionEstandar> = {};
  @Input() autoevaluacion: Autoevaluacion | null = null;
  @Input() soloLectura = false;
  @Input() puedeEscribir = true;
  @Input() puedeFinalizarAccion = true;
  @Input() guardandoIds: readonly string[] = [];
  @Input() finalizando = false;
  @Input() umbralPlanMejora: string | null = null;
  @Output() alCalificar = new EventEmitter<{
    estandarId: string;
    resultado: ResultadoCalificacion;
    observaciones: string | null;
  }>();
  @Output() alCambiarObservaciones = new EventEmitter<{
    estandarId: string;
    observaciones: string | null;
  }>();
  @Output() alFinalizar = new EventEmitter<void>();

  readonly total = TOTAL_ESTANDARES_MINIMOS;
  cicloActual: CicloPhva = 'PLANEAR';

  ngOnInit(): void {
    this.cicloActual = this.finalizada
      ? 'PLANEAR'
      : primeraFaseIncompleta(this.estandares, this.calificaciones);
  }

  get fases(): AvanceFasePhva[] {
    return avancesPorFase(this.estandares, this.calificaciones);
  }

  get itemsFaseActual(): EstandarMinimo[] {
    return agruparEstandaresPorCiclo(this.estandares)[this.cicloActual] ?? [];
  }

  get calificadosFaseActual(): number {
    return this.itemsFaseActual.filter((item) => this.calificaciones[item.id]).length;
  }

  get esUltimaFase(): boolean {
    return this.cicloActual === ultimaFaseConItems(this.estandares);
  }

  get calificados(): number {
    return Object.keys(this.calificaciones).length;
  }

  get finalizada(): boolean {
    return this.autoevaluacion?.puntaje_total != null;
  }

  get enlacePlanId(): string | null {
    const autoevaluacion = this.autoevaluacion;
    if (
      !autoevaluacion ||
      autoevaluacion.puntaje_total == null ||
      !autoevaluacion.requiere_plan_mejora ||
      !this.autenticacion.tienePermiso(PLANES_MEJORA_VER)
    ) {
      return null;
    }
    return autoevaluacion.id;
  }

  get readonly(): boolean {
    return this.soloLectura || this.finalizada || !this.puedeEscribir;
  }

  get puedeFinalizar(): boolean {
    return this.puedeFinalizarAccion && !this.finalizada && this.calificados >= this.total;
  }

  seleccionarFase(ciclo: CicloPhva): void {
    this.cicloActual = ciclo;
    this.cdr.markForCheck();
  }
}
