import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";

import { environment } from "../../../../environments/environment";
import type {
  RespuestaSugerenciaControles,
  RespuestaSugerenciaValoracion,
} from "../modelos";

@Injectable({ providedIn: "root" })
export class ServicioAsistenciaRiesgo {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  sugerirValoracion(peligroId: string): Observable<RespuestaSugerenciaValoracion> {
    return this.http.post<RespuestaSugerenciaValoracion>(
      `${this.baseUrl}/peligros/${this.id(peligroId)}/sugerencias/valoracion`,
      {}
    );
  }

  sugerirControles(evaluacionId: string): Observable<RespuestaSugerenciaControles> {
    return this.http.post<RespuestaSugerenciaControles>(
      `${this.baseUrl}/evaluaciones-riesgo/${this.id(evaluacionId)}/sugerencias/controles`,
      {}
    );
  }

  private id(valor: string): string {
    return encodeURIComponent(valor);
  }
}
