import { NgFor, NgIf } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';

import { AlertaComponent, BotonComponent } from '@app/shared';

import type {
  CitaNormativa,
  ControlSugerido,
  RespuestaErrorApi,
  SolicitudControl,
  TipoControl,
} from '../../modelos';
import { ServicioAsistenciaRiesgo } from '../../servicios/servicio-asistencia-riesgo';

export interface DatosSugerenciaControles {
  evaluacionId: string;
}

export interface ItemControlSugerido extends ControlSugerido {
  seleccionado: boolean;
}

@Component({
  selector: 'app-dialogo-sugerencia-controles',
  standalone: true,
  imports: [NgFor, NgIf, FormsModule, AlertaComponent, BotonComponent],
  templateUrl: './dialogo-sugerencia-controles.component.html',
  styleUrls: ['./dialogo-sugerencia-controles.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DialogoSugerenciaControlesComponent implements OnInit {
  readonly datos = inject<DatosSugerenciaControles>(DIALOG_DATA);
  private readonly dialogo = inject(
    DialogRef<SolicitudControl[] | undefined, DialogoSugerenciaControlesComponent>,
  );
  private readonly asistencia = inject(ServicioAsistenciaRiesgo);
  private readonly cdr = inject(ChangeDetectorRef);

  readonly tiposControl: Array<{ valor: TipoControl; etiqueta: string }> = [
    { valor: 'ELIMINACION', etiqueta: 'Eliminación' },
    { valor: 'SUSTITUCION', etiqueta: 'Sustitución' },
    { valor: 'INGENIERIA', etiqueta: 'Control de ingeniería' },
    { valor: 'ADMINISTRATIVO', etiqueta: 'Control administrativo' },
    { valor: 'EPP', etiqueta: 'Equipo de protección personal (EPP)' },
  ];

  cargando = false;
  mensajeError = '';
  cita: CitaNormativa | null = null;
  items: ItemControlSugerido[] = [];

  ngOnInit(): void {
    this.cargarSugerencia();
  }

  cargarSugerencia(): void {
    this.cargando = true;
    this.mensajeError = '';
    this.asistencia.sugerirControles(this.datos.evaluacionId).subscribe({
      next: (respuesta) => {
        this.cita = respuesta.cita;
        this.items = respuesta.controles.map((control) => ({
          ...control,
          seleccionado: true,
        }));
        this.cargando = false;
        this.cdr.markForCheck();
      },
      error: (error: HttpErrorResponse) => {
        const respuesta = error.error as Partial<RespuestaErrorApi> | null;
        this.mensajeError =
          respuesta?.mensaje ??
          (error.status === 0
            ? 'No fue posible conectar con el backend.'
            : 'No fue posible obtener la sugerencia de controles.');
        this.cargando = false;
        this.cdr.markForCheck();
      },
    });
  }

  confirmar(): void {
    const seleccionados = this.items
      .filter((item) => item.seleccionado && item.descripcion.trim())
      .map((item) => ({ tipo: item.tipo, descripcion: item.descripcion.trim() }));
    if (seleccionados.length === 0) {
      this.mensajeError = 'Selecciona al menos un control para guardar.';
      this.cdr.markForCheck();
      return;
    }
    this.dialogo.close(seleccionados);
  }

  cancelar(): void {
    this.dialogo.close(undefined);
  }
}
