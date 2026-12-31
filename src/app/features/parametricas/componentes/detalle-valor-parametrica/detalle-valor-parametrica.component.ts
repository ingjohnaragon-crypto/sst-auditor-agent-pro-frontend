import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import { formatearValorParametrica } from '../../utilidades/agrupar-parametricas';

@Component({
  selector: 'app-detalle-valor-parametrica',
  standalone: true,
  imports: [NgIf],
  templateUrl: './detalle-valor-parametrica.component.html',
  styleUrls: ['./detalle-valor-parametrica.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DetalleValorParametricaComponent {
  @Input() valor: unknown = null;
  @Input() vigenciaDesde: string | null = null;
  @Input() vigenciaHasta: string | null = null;

  get valorFormateado(): string {
    return formatearValorParametrica(this.valor);
  }
}
