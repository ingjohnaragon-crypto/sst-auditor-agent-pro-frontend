export type RolUsuario = 'ADMINISTRADOR' | 'AUDITOR_SST' | 'CONSULTA';

export interface PerfilSesion {
  id: string;
  codigo: string;
  nombre: string;
}

export interface UsuarioAutenticado {
  id: string;
  nombre_completo: string;
  correo: string;
  rol: RolUsuario | null;
  perfiles: PerfilSesion[];
  permisos: string[];
}
