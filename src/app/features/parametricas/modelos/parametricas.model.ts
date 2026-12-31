/** Contratos de consulta y publicación de parámetros normativos. */

export interface VigenciaParametro {
  id: string;
  parametro_id: string;
  codigo: string;
  vigencia_desde: string;
  vigencia_hasta: string | null;
  valor: unknown;
  publicada_por: string | null;
  publicada_en: string;
  usada: boolean;
}

export interface ParametroNormativo {
  id: string;
  codigo: string;
  norma_origen: string;
  nombre: string;
  vigencia_activa: VigenciaParametro | null;
}

export interface ImpactoVigencia {
  codigo: string;
  vigencia_id: string | null;
  autoevaluaciones: number;
  evaluaciones_riesgo: number;
  periodos_indicador: number;
}

export interface SolicitudPublicarVigencia {
  vigencia_desde: string;
  valor: unknown;
}

export interface GrupoParametricasNorma {
  norma: string;
  parametros: ParametroNormativo[];
}

export interface VigenciaActivaParametrica {
  codigo: string;
  norma_origen: string;
  vigencia_id: string;
  vigencia_desde: string;
  vigencia_hasta: string | null;
  valor: unknown;
}
