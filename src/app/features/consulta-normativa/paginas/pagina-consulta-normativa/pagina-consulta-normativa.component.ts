import { NgFor, NgIf, NgTemplateOutlet } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
  inject,
} from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Subscription } from 'rxjs';
import { finalize } from 'rxjs/operators';

import { AlertaComponent, BotonComponent } from '@app/shared';

import { SelectorEmpresaComponent } from '../../../diagnostico/componentes/selector-empresa/selector-empresa.component';
import type { Empresa } from '../../../diagnostico/modelos';
import { ServicioEmpresas } from '../../../diagnostico/servicios/servicio-empresas';
import type { RespuestaErrorApi } from '../../../../nucleo/auth/modelos';
import type { RespuestaConsultaNormativa } from '../../modelos/consulta-normativa.model';
import { ServicioConsultaNormativa } from '../../servicios/servicio-consulta-normativa';
import { dividirEnBloques, type BloqueRespuesta } from '../../utilidades/bloques-respuesta';

@Component({
  selector: 'app-pagina-consulta-normativa',
  standalone: true,
  imports: [
    NgFor,
    NgIf,
    NgTemplateOutlet,
    ReactiveFormsModule,
    AlertaComponent,
    BotonComponent,
    SelectorEmpresaComponent,
  ],
  templateUrl: './pagina-consulta-normativa.component.html',
  styleUrls: ['./pagina-consulta-normativa.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginaConsultaNormativaComponent implements OnInit, OnDestroy {
  private readonly empresasApi = inject(ServicioEmpresas);
  private readonly consultaApi = inject(ServicioConsultaNormativa);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly fb = inject(FormBuilder);
  private readonly suscripciones = new Subscription();

  empresas: Empresa[] = [];
  empresaSeleccionadaId = '';
  cargandoEmpresas = false;
  consultando = false;
  mensajeError = '';
  resultado: RespuestaConsultaNormativa | null = null;
  bloques: BloqueRespuesta[] = [];

  readonly formulario = this.fb.nonNullable.group({
    pregunta: ['', [Validators.required, Validators.pattern(/\S/)]],
  });

  ngOnInit(): void {
    this.sincronizarFormulario();
    this.cargarEmpresas();
  }

  ngOnDestroy(): void {
    this.suscripciones.unsubscribe();
  }

  cargarEmpresas(): void {
    this.cargandoEmpresas = true;
    this.mensajeError = '';
    this.suscripciones.add(
      this.empresasApi
        .listar()
        .pipe(
          finalize(() => {
            this.cargandoEmpresas = false;
            this.cdr.markForCheck();
          })
        )
        .subscribe({
          next: (empresas) => {
            this.empresas = empresas;
            if (empresas.length === 1) {
              this.empresaSeleccionadaId = empresas[0].id;
            }
            this.sincronizarFormulario();
          },
          error: (error: HttpErrorResponse) => this.mostrarError(error),
        })
    );
  }

  seleccionarEmpresa(empresaId: string): void {
    this.empresaSeleccionadaId = empresaId;
    this.resultado = null;
    this.mensajeError = '';
    this.sincronizarFormulario();
    this.cdr.markForCheck();
  }

  enviar(): void {
    if (!this.empresaSeleccionadaId) {
      return;
    }
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.mensajeError = 'Escribe una pregunta para consultar.';
      this.cdr.markForCheck();
      return;
    }
    this.consultando = true;
    this.mensajeError = '';
    this.suscripciones.add(
      this.consultaApi
        .consultar(this.empresaSeleccionadaId, {
          pregunta: this.formulario.controls.pregunta.value.trim(),
        })
        .pipe(
          finalize(() => {
            this.consultando = false;
            this.cdr.markForCheck();
          })
        )
        .subscribe({
          next: (resultado) => {
            this.resultado = resultado;
            this.bloques = dividirEnBloques(resultado.respuesta);
          },
          error: (error: HttpErrorResponse) => this.mostrarError(error),
        })
    );
  }

  private sincronizarFormulario(): void {
    if (this.empresaSeleccionadaId) {
      this.formulario.enable({ emitEvent: false });
    } else {
      this.formulario.disable({ emitEvent: false });
    }
  }

  private mostrarError(error: HttpErrorResponse): void {
    const respuesta = error.error as Partial<RespuestaErrorApi> | null;
    this.mensajeError =
      respuesta?.mensaje ??
      (error.status === 0
        ? 'No fue posible conectar con el backend.'
        : 'No fue posible completar la operación.');
    this.cdr.markForCheck();
  }
}
