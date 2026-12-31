export interface PermisoCatalogoAcceso {
  codigo: string;
  accion: string;
  reservado: boolean;
}

export interface FuncionalidadAcceso {
  codigo: string;
  nombre: string;
  permisos: PermisoCatalogoAcceso[];
}
