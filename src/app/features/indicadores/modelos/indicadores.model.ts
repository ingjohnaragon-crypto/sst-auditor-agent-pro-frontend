export type SentidoMeta = 'MINIMIZAR' | 'MAXIMIZAR';

export type ValorIndicador = string | number;

export interface SolicitudCalcularIndicadores {
  numero_accidentes: number;
  dias_incapacidad: number;
  dias_cargados: number;
  horas_trabajadas: number;
  periodos_transcurridos: number;
  periodos_totales: number;
  meta_frecuencia: number;
  sentido_frecuencia: SentidoMeta;
  meta_severidad: number;
  sentido_severidad: SentidoMeta;
}

export interface SolicitudGuardarPeriodoIndicador extends SolicitudCalcularIndicadores {
  anio: number;
  mes: number;
}

export interface ComparacionMeta {
  meta: ValorIndicador;
  sentido: SentidoMeta;
  cumplida: boolean;
  desviacion_absoluta: ValorIndicador;
  desviacion_porcentual: ValorIndicador | null;
}

export interface RespuestaIndicadores {
  tasa_frecuencia: ValorIndicador;
  tasa_severidad: ValorIndicador;
  frecuencia_proyectada: ValorIndicador;
  severidad_proyectada: ValorIndicador;
  frecuencia: ComparacionMeta;
  severidad: ComparacionMeta;
}

export interface RespuestaPeriodoIndicador extends RespuestaIndicadores {
  id: string;
  empresa_id: string;
  anio: number;
  mes: number;
  numero_accidentes: number;
  dias_incapacidad: number;
  dias_cargados: number;
  horas_trabajadas: ValorIndicador;
  periodos_transcurridos: number;
  periodos_totales: number;
  fecha_creacion: string;
  fecha_actualizacion: string;
}
