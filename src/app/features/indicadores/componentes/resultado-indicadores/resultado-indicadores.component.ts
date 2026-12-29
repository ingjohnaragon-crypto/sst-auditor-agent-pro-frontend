import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import type { ComparacionMeta, RespuestaIndicadores } from '../../modelos';
import { etiquetaSentido, textoIndicador, textoReglaSentido } from '../../utilidades/texto-indicador';

@Component({
  selector: 'app-resultado-indicadores',
  standalone: true,
  imports: [NgIf],
  templateUrl: './resultado-indicadores.component.html',
  styleUrls: ['./resultado-indicadores.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResultadoIndicadoresComponent {
  @Input() resultado: RespuestaIndicadores | null = null;

  readonly textoIndicador = textoIndicador;
  readonly etiquetaSentido = etiquetaSentido;
  readonly textoReglaSentido = textoReglaSentido;

  claseCumplida(comparacion: ComparacionMeta): string {
    return comparacion.cumplida
      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
      : 'border-amber-200 bg-amber-50 text-amber-900';
  }

  textoCumplida(comparacion: ComparacionMeta): string {
    return comparacion.cumplida ? 'Meta cumplida' : 'Meta no cumplida';
  }
}
