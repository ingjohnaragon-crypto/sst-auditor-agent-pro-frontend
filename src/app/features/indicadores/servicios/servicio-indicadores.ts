import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { codificarIdRuta } from '../../archivos/utilidades/codificar-id-ruta';
import type {
  RespuestaIndicadores,
  RespuestaPeriodoIndicador,
  SolicitudCalcularIndicadores,
  SolicitudGuardarPeriodoIndicador,
} from '../modelos';

@Injectable({ providedIn: 'root' })
export class ServicioIndicadores {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  calcular(
    empresaId: string,
    solicitud: SolicitudCalcularIndicadores
  ): Observable<RespuestaIndicadores> {
    return this.http.post<RespuestaIndicadores>(`${this.urlEmpresa(empresaId)}/calcular`, solicitud);
  }

  guardar(
    empresaId: string,
    solicitud: SolicitudGuardarPeriodoIndicador
  ): Observable<RespuestaPeriodoIndicador> {
    return this.http.post<RespuestaPeriodoIndicador>(this.urlEmpresa(empresaId), solicitud);
  }

  listar(empresaId: string): Observable<RespuestaPeriodoIndicador[]> {
    return this.http.get<RespuestaPeriodoIndicador[]>(this.urlEmpresa(empresaId));
  }

  private urlEmpresa(empresaId: string): string {
    return `${this.baseUrl}/empresas/${codificarIdRuta(empresaId)}/indicadores`;
  }
}
