import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../../environments/environment';
import { codificarIdRuta } from '../../archivos/utilidades/codificar-id-ruta';
import type {
  FuncionalidadAcceso,
  PerfilAcceso,
  SolicitudActualizarPerfilAcceso,
  SolicitudActualizarUsuarioAcceso,
  SolicitudCrearPerfilAcceso,
  SolicitudCrearUsuarioAcceso,
  SolicitudReemplazarPerfilesUsuario,
  SolicitudReemplazarPermisosPerfil,
  UsuarioAcceso,
} from '../modelos';

@Injectable({ providedIn: 'root' })
export class ServicioAccesos {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiBaseUrl}/accesos`;

  listarFuncionalidades(): Observable<FuncionalidadAcceso[]> {
    return this.http.get<FuncionalidadAcceso[]>(`${this.baseUrl}/funcionalidades`);
  }

  listarUsuarios(): Observable<UsuarioAcceso[]> {
    return this.http.get<UsuarioAcceso[]>(`${this.baseUrl}/usuarios`);
  }

  crearUsuario(solicitud: SolicitudCrearUsuarioAcceso): Observable<UsuarioAcceso> {
    return this.http.post<UsuarioAcceso>(`${this.baseUrl}/usuarios`, solicitud);
  }

  actualizarUsuario(
    id: string,
    solicitud: SolicitudActualizarUsuarioAcceso
  ): Observable<UsuarioAcceso> {
    return this.http.patch<UsuarioAcceso>(
      `${this.baseUrl}/usuarios/${codificarIdRuta(id)}`,
      solicitud
    );
  }

  reemplazarPerfilesUsuario(
    id: string,
    solicitud: SolicitudReemplazarPerfilesUsuario
  ): Observable<UsuarioAcceso> {
    return this.http.put<UsuarioAcceso>(
      `${this.baseUrl}/usuarios/${codificarIdRuta(id)}/perfiles`,
      solicitud
    );
  }

  listarPerfiles(): Observable<PerfilAcceso[]> {
    return this.http.get<PerfilAcceso[]>(`${this.baseUrl}/perfiles`);
  }

  crearPerfil(solicitud: SolicitudCrearPerfilAcceso): Observable<PerfilAcceso> {
    return this.http.post<PerfilAcceso>(`${this.baseUrl}/perfiles`, solicitud);
  }

  actualizarPerfil(id: string, solicitud: SolicitudActualizarPerfilAcceso): Observable<PerfilAcceso> {
    return this.http.patch<PerfilAcceso>(
      `${this.baseUrl}/perfiles/${codificarIdRuta(id)}`,
      solicitud
    );
  }

  reemplazarPermisosPerfil(
    id: string,
    solicitud: SolicitudReemplazarPermisosPerfil
  ): Observable<PerfilAcceso> {
    return this.http.put<PerfilAcceso>(
      `${this.baseUrl}/perfiles/${codificarIdRuta(id)}/permisos`,
      solicitud
    );
  }

  borrarPerfil(id: string): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/perfiles/${codificarIdRuta(id)}`);
  }
}
