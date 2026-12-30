export interface PerfilAcceso {
  id: string;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  es_sistema: boolean;
  permisos: string[];
  total_usuarios: number;
}

export interface SolicitudCrearPerfilAcceso {
  nombre: string;
  descripcion?: string | null;
  permisos: string[];
}

export interface SolicitudActualizarPerfilAcceso {
  nombre?: string;
  descripcion?: string | null;
}

export interface SolicitudReemplazarPermisosPerfil {
  permisos: string[];
}
