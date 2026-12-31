import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import type {
  ImpactoVigencia,
  ParametroNormativo,
  SolicitudPublicarVigencia,
  VigenciaActivaParametrica,
  VigenciaParametro,
} from '../modelos';

@Injectable({ providedIn: 'root' })
export class ServicioParametricas {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/parametricas`;

  listar(): Observable<ParametroNormativo[]> {
    return this.http.get<ParametroNormativo[]>(this.baseUrl);
  }

  listarVigentes(norma: string): Observable<VigenciaActivaParametrica[]> {
    return this.http.get<VigenciaActivaParametrica[]>(
      `${this.baseUrl}/vigentes/${encodeURIComponent(norma)}`
    );
  }

  obtener(codigo: string): Observable<ParametroNormativo> {
    return this.http.get<ParametroNormativo>(this.urlCodigo(codigo));
  }

  listarHistorial(codigo: string): Observable<VigenciaParametro[]> {
    return this.http.get<VigenciaParametro[]>(`${this.urlCodigo(codigo)}/vigencias`);
  }

  obtenerImpacto(codigo: string): Observable<ImpactoVigencia> {
    return this.http.get<ImpactoVigencia>(`${this.urlCodigo(codigo)}/impacto`);
  }

  publicar(codigo: string, solicitud: SolicitudPublicarVigencia): Observable<VigenciaParametro> {
    return this.http.post<VigenciaParametro>(`${this.urlCodigo(codigo)}/vigencias`, solicitud);
  }

  private urlCodigo(codigo: string): string {
    return `${this.baseUrl}/${encodeURIComponent(codigo)}`;
  }
}
