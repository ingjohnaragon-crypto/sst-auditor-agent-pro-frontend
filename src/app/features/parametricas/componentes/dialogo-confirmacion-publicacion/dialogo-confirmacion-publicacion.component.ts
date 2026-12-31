import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';

import { AlertaComponent, BotonComponent } from '@app/shared';

import type { ImpactoVigencia } from '../../modelos';
import { ResumenImpactoVigenciaComponent } from '../resumen-impacto-vigencia/resumen-impacto-vigencia.component';

export interface DatosConfirmacionPublicacion {
  codigo: string;
  vigenciaDesde: string;
  impacto: ImpactoVigencia;
}

@Component({
  selector: 'app-dialogo-confirmacion-publicacion',
  standalone: true,
  imports: [AlertaComponent, BotonComponent, ResumenImpactoVigenciaComponent],
  templateUrl: './dialogo-confirmacion-publicacion.component.html',
  styleUrls: ['./dialogo-confirmacion-publicacion.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DialogoConfirmacionPublicacionComponent {
  readonly datos = inject<DatosConfirmacionPublicacion>(DIALOG_DATA);
  private readonly dialogo = inject(DialogRef<boolean, DialogoConfirmacionPublicacionComponent>);

  responder(confirmado: boolean): void {
    this.dialogo.close(confirmado);
  }
}
