import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';

import { AlertaComponent, BotonComponent } from '@app/shared';

export interface DatosConfirmacionAccesos {
  titulo: string;
  mensaje: string;
  etiquetaConfirmar: string;
}

@Component({
  selector: 'app-dialogo-confirmacion-accesos',
  standalone: true,
  imports: [AlertaComponent, BotonComponent],
  templateUrl: './dialogo-confirmacion-accesos.component.html',
  styleUrls: ['./dialogo-confirmacion-accesos.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DialogoConfirmacionAccesosComponent {
  readonly datos = inject<DatosConfirmacionAccesos>(DIALOG_DATA);
  private readonly dialogo = inject(
    DialogRef<boolean, DialogoConfirmacionAccesosComponent>
  );

  responder(confirmado: boolean): void {
    this.dialogo.close(confirmado);
  }
}
