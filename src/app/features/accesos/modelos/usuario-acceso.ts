export interface PerfilAsignadoAcceso {
  id: string;
  codigo: string;
  nombre: string;
}

export interface UsuarioAcceso {
  id: string;
  nombre_completo: string;
  correo: string;
  activo: boolean;
  perfiles: PerfilAsignadoAcceso[];
  fecha_creacion: string;
}

export interface SolicitudCrearUsuarioAcceso {
  nombre_completo: string;
  correo: string;
  contrasena: string;
  perfil_ids: string[];
}

export interface SolicitudActualizarUsuarioAcceso {
  nombre_completo?: string;
  correo?: string;
  activo?: boolean;
  contrasena?: string;
}

export interface SolicitudReemplazarPerfilesUsuario {
  perfil_ids: string[];
}
