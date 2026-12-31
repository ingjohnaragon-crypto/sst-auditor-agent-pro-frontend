import { NgIf } from '@angular/common';
import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  inject,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { AlertaComponent, BotonComponent } from '@app/shared';

import type { SolicitudPublicarVigencia } from '../../modelos';
import { formatearValorParametrica } from '../../utilidades/agrupar-parametricas';

@Component({
  selector: 'app-formulario-publicar-vigencia',
  standalone: true,
  imports: [NgIf, ReactiveFormsModule, AlertaComponent, BotonComponent],
  templateUrl: './formulario-publicar-vigencia.component.html',
  styleUrls: ['./formulario-publicar-vigencia.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormularioPublicarVigenciaComponent implements OnChanges {
  private readonly fb = inject(FormBuilder);

  @Input() valorActual: unknown = null;
  @Input() publicando = false;
  @Output() alPublicar = new EventEmitter<SolicitudPublicarVigencia>();

  mensajeError = '';

  readonly formulario = this.fb.nonNullable.group({
    vigencia_desde: ['', Validators.required],
    valor_json: ['', Validators.required],
  });

  ngOnChanges(cambios: SimpleChanges): void {
    if (cambios['valorActual']) {
      this.formulario.patchValue({
        valor_json: this.valorActual == null ? '' : formatearValorParametrica(this.valorActual),
      });
    }
  }

  enviar(): void {
    this.mensajeError = '';
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.mensajeError = 'Indica la fecha de inicio y el valor JSON.';
      return;
    }
    try {
      const valor = JSON.parse(this.formulario.controls.valor_json.value) as unknown;
      this.alPublicar.emit({
        vigencia_desde: this.formulario.controls.vigencia_desde.value,
        valor,
      });
    } catch {
      this.mensajeError = 'El valor debe ser JSON válido.';
    }
  }
}
