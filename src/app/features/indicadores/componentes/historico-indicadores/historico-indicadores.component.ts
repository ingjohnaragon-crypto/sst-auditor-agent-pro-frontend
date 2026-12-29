import { NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import type { RespuestaPeriodoIndicador } from '../../modelos';
import { etiquetaSentido, textoIndicador } from '../../utilidades/texto-indicador';

@Component({
  selector: 'app-historico-indicadores',
  standalone: true,
  imports: [NgFor, NgIf],
  templateUrl: './historico-indicadores.component.html',
  styleUrls: ['./historico-indicadores.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HistoricoIndicadoresComponent {
  @Input() periodos: RespuestaPeriodoIndicador[] = [];
  @Input() cargando = false;

  readonly textoIndicador = textoIndicador;
  readonly etiquetaSentido = etiquetaSentido;

  readonly trackPeriodo = (_: number, periodo: RespuestaPeriodoIndicador): string => periodo.id;
}
