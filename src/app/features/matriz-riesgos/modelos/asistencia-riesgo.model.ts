import type { TipoControl } from "./matriz-riesgos.model";

export interface RespuestaSugerenciaValoracion {
  nivel_deficiencia: number;
  nivel_exposicion: number;
  nivel_consecuencia: number;
  justificacion: string;
  requiere_confirmacion: boolean;
}

export interface ControlSugerido {
  tipo: TipoControl;
  descripcion: string;
}

export interface CitaNormativa {
  norma: string;
  articulo: string;
  texto: string;
}

export interface RespuestaSugerenciaControles {
  controles: ControlSugerido[];
  cita: CitaNormativa;
  requiere_confirmacion: boolean;
}
