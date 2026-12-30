import { NgFor, NgIf } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { AlertaComponent, BotonComponent } from '@app/shared';

import type { PerfilAcceso, UsuarioAcceso } from '../../modelos';

export interface DatosDialogoUsuarioAccesos {
  modo: 'crear' | 'editar';
  perfiles: PerfilAcceso[];
  usuario?: UsuarioAcceso;
}

export interface ResultadoDialogoUsuarioAccesos {
  nombre_completo: string;
  correo: string;
  contrasena: string;
  perfil_ids: string[];
  activo: boolean;
}

@Component({
  selector: 'app-dialogo-usuario-accesos',
  standalone: true,
  imports: [NgFor, NgIf, ReactiveFormsModule, AlertaComponent, BotonComponent],
  templateUrl: './dialogo-usuario-accesos.component.html',
  styleUrls: ['./dialogo-usuario-accesos.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DialogoUsuarioAccesosComponent {
  readonly datos = inject<DatosDialogoUsuarioAccesos>(DIALOG_DATA);
  private readonly dialogo = inject(
    DialogRef<ResultadoDialogoUsuarioAccesos | undefined, DialogoUsuarioAccesosComponent>
  );
  private readonly fb = inject(FormBuilder);

  readonly formulario = this.fb.nonNullable.group({
    nombre_completo: [this.datos.usuario?.nombre_completo ?? '', [Validators.required]],
    correo: [this.datos.usuario?.correo ?? '', [Validators.required, Validators.email]],
    contrasena: [
      '',
      this.datos.modo === 'crear'
        ? [Validators.required, Validators.minLength(8)]
        : [
            (control) => {
              const valor = String(control.value ?? '');
              if (!valor) {
                return null;
              }
              return valor.length >= 8 ? null : { minlength: true };
            },
          ],
    ],
    perfil_ids: [
      this.datos.usuario?.perfiles.map((perfil) => perfil.id) ?? [],
      [Validators.required, Validators.minLength(1)],
    ],
    activo: [this.datos.usuario?.activo ?? true],
  });

  get titulo(): string {
    return this.datos.modo === 'crear' ? 'Nuevo usuario' : 'Editar usuario';
  }

  marcadoDesdeEvento(evento: Event): boolean {
    return (evento.target as HTMLInputElement).checked;
  }

  estaSeleccionado(perfilId: string): boolean {
    return this.formulario.controls.perfil_ids.value.includes(perfilId);
  }

  alternarPerfil(perfilId: string, marcado: boolean): void {
    const actuales = this.formulario.controls.perfil_ids.value;
    const siguientes = marcado
      ? [...new Set([...actuales, perfilId])]
      : actuales.filter((id) => id !== perfilId);
    this.formulario.controls.perfil_ids.setValue(siguientes);
    this.formulario.controls.perfil_ids.markAsTouched();
  }

  cancelar(): void {
    this.dialogo.close(undefined);
  }

  guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }
    const valor = this.formulario.getRawValue();
    this.dialogo.close({
      nombre_completo: valor.nombre_completo.trim(),
      correo: valor.correo.trim(),
      contrasena: valor.contrasena,
      perfil_ids: valor.perfil_ids,
      activo: valor.activo,
    });
  }
}
