import { NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { BotonComponent } from '@app/shared';

import type { PerfilAcceso } from '../../modelos';

export interface DatosDialogoPerfilAccesos {
  modo: 'crear' | 'editar';
  perfil?: PerfilAcceso;
}

export interface ResultadoDialogoPerfilAccesos {
  nombre: string;
  descripcion: string;
}

@Component({
  selector: 'app-dialogo-perfil-accesos',
  standalone: true,
  imports: [NgIf, ReactiveFormsModule, BotonComponent],
  templateUrl: './dialogo-perfil-accesos.component.html',
  styleUrls: ['./dialogo-perfil-accesos.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DialogoPerfilAccesosComponent {
  readonly datos = inject<DatosDialogoPerfilAccesos>(DIALOG_DATA);
  private readonly dialogo = inject(
    DialogRef<ResultadoDialogoPerfilAccesos | undefined, DialogoPerfilAccesosComponent>
  );
  private readonly fb = inject(FormBuilder);

  readonly formulario = this.fb.nonNullable.group({
    nombre: [
      { value: this.datos.perfil?.nombre ?? '', disabled: !!this.datos.perfil?.es_sistema },
      [Validators.required],
    ],
    descripcion: [
      {
        value: this.datos.perfil?.descripcion ?? '',
        disabled: !!this.datos.perfil?.es_sistema,
      },
    ],
  });

  get titulo(): string {
    return this.datos.modo === 'crear' ? 'Nuevo perfil' : 'Editar perfil';
  }

  cancelar(): void {
    this.dialogo.close(undefined);
  }

  guardar(): void {
    if (this.datos.perfil?.es_sistema) {
      this.dialogo.close(undefined);
      return;
    }
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const valor = this.formulario.getRawValue();
    this.dialogo.close({
      nombre: valor.nombre.trim(),
      descripcion: valor.descripcion.trim(),
    });
  }
}
