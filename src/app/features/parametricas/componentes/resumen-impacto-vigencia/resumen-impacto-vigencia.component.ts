import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

import type { ImpactoVigencia } from '../../modelos';

@Component({
  selector: 'app-resumen-impacto-vigencia',
  standalone: true,
  imports: [NgIf],
  templateUrl: './resumen-impacto-vigencia.component.html',
  styleUrls: ['./resumen-impacto-vigencia.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResumenImpactoVigenciaComponent {
  @Input() impacto: ImpactoVigencia | null = null;
}
