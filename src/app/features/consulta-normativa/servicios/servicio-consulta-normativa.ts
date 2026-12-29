import { HttpClient } from "@angular/common/http";
import { Injectable, inject } from "@angular/core";
import { Observable } from "rxjs";

import { environment } from "../../../../environments/environment";
import type {
  RespuestaConsultaNormativa,
  SolicitudConsultaNormativa,
} from "../modelos/consulta-normativa.model";

@Injectable({ providedIn: "root" })
export class ServicioConsultaNormativa {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.apiBaseUrl;

  consultar(
    empresaId: string,
    solicitud: SolicitudConsultaNormativa
  ): Observable<RespuestaConsultaNormativa> {
    return this.http.post<RespuestaConsultaNormativa>(
      `${this.baseUrl}/empresas/${encodeURIComponent(empresaId)}/consultas-normativas`,
      solicitud
    );
  }
}
