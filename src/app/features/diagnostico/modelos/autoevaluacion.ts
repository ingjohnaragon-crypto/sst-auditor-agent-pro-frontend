import type { CalificacionEstandar } from './calificacion-estandar';
import type { VigenciaCongelada } from './vigencia-congelada';

export interface Autoevaluacion {
  id: string;
  empresa_id: string;
  usuario_id: string;
  fecha: string;
  puntaje_total: string | null;
  requiere_plan_mejora: boolean;
  calificaciones: CalificacionEstandar[];
  vigencias_res312?: Record<string, string>;
  detalle_vigencias?: VigenciaCongelada[];
  fecha_creacion: string;
  fecha_actualizacion: string;
}
