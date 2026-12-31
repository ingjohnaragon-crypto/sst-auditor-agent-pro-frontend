import { NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, EventEmitter, Input, Output } from '@angular/core';

import { BotonComponent } from '@app/shared';

import type { ParametroNormativo } from '../../modelos';

@Component({
  selector: 'app-tabla-parametricas-norma',
  standalone: true,
  imports: [NgFor, NgIf, BotonComponent],
  templateUrl: './tabla-parametricas-norma.component.html',
  styleUrls: ['./tabla-parametricas-norma.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TablaParametricasNormaComponent {
  @Input({ required: true }) norma = '';
  @Input() parametros: ParametroNormativo[] = [];
  @Input() cargando = false;
  @Output() alVerDetalle = new EventEmitter<ParametroNormativo>();

  trackParametro(_indice: number, parametro: ParametroNormativo): string {
    return parametro.codigo;
  }

  vigenciaTexto(parametro: ParametroNormativo): string {
    const vigencia = parametro.vigencia_activa;
    if (!vigencia) {
      return 'Sin vigencia activa';
    }
    const hasta = vigencia.vigencia_hasta ?? 'abierta';
    return `${vigencia.vigencia_desde} → ${hasta}`;
  }
}
