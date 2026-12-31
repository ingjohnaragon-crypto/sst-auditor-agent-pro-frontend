import { NgFor, NgIf } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnInit,
  inject,
} from '@angular/core';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';

import { AlertaComponent } from '@app/shared';

import { mensajeErrorHttp } from '../../../archivos/utilidades/mensaje-error-http';
import { TablaParametricasNormaComponent } from '../../componentes/tabla-parametricas-norma/tabla-parametricas-norma.component';
import type { GrupoParametricasNorma, ParametroNormativo } from '../../modelos';
import { ServicioParametricas } from '../../servicios/servicio-parametricas';
import { agruparParametricasPorNorma } from '../../utilidades/agrupar-parametricas';

@Component({
  selector: 'app-pagina-parametricas',
  standalone: true,
  imports: [NgFor, NgIf, AlertaComponent, TablaParametricasNormaComponent],
  templateUrl: './pagina-parametricas.component.html',
  styleUrls: ['./pagina-parametricas.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginaParametricasComponent implements OnInit {
  private readonly parametricas = inject(ServicioParametricas);
  private readonly router = inject(Router);
  private readonly cdr = inject(ChangeDetectorRef);

  grupos: GrupoParametricasNorma[] = [];
  cargando = false;
  mensajeError = '';

  ngOnInit(): void {
    void this.cargar();
  }

  async cargar(): Promise<void> {
    this.cargando = true;
    this.mensajeError = '';
    this.cdr.markForCheck();
    try {
      const parametros = await firstValueFrom(this.parametricas.listar());
      this.grupos = agruparParametricasPorNorma(parametros);
    } catch (error) {
      this.mensajeError =
        error instanceof HttpErrorResponse
          ? mensajeErrorHttp(error)
          : 'No fue posible cargar las paramétricas.';
    } finally {
      this.cargando = false;
      this.cdr.markForCheck();
    }
  }

  verDetalle(parametro: ParametroNormativo): void {
    void this.router.navigate(['/parametricas', parametro.codigo]);
  }

  trackGrupo(_indice: number, grupo: GrupoParametricasNorma): string {
    return grupo.norma;
  }
}
