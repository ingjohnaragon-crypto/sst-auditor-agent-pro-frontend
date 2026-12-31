import type { AceptabilidadRiesgo, InterpretacionNR } from './matriz-riesgos.model';

export interface RangoNrGtc45 {
  interpretacion: InterpretacionNR;
  minimo: number;
  maximo: number;
}

export interface EscalasGtc45 {
  nd: number[];
  ne: number[];
  nc: number[];
  rangosNr: RangoNrGtc45[];
  aceptabilidad: Record<InterpretacionNR, AceptabilidadRiesgo>;
}
