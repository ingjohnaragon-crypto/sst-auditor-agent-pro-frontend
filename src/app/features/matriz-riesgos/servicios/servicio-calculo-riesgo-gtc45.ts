import { Injectable } from '@angular/core';

import type { EscalasGtc45, InterpretacionNR, ResultadoCalculoGtc45 } from '../modelos';

/**
 * Preview GTC 45 en el cliente.
 * Las escalas y umbrales salen de la vigencia activa; la persistencia sigue en el backend.
 */
@Injectable({ providedIn: 'root' })
export class ServicioCalculoRiesgoGtc45 {
  private escalas: EscalasGtc45 | null = null;

  cargarEscalas(escalas: EscalasGtc45): void {
    this.escalas = escalas;
  }

  limpiarEscalas(): void {
    this.escalas = null;
  }

  escalasCargadas(): EscalasGtc45 | null {
    return this.escalas;
  }

  calcular(
    nivelDeficiencia: number | null | undefined,
    nivelExposicion: number | null | undefined,
    nivelConsecuencia: number | null | undefined
  ): ResultadoCalculoGtc45 | null {
    if (!this.escalas) {
      return null;
    }
    if (
      !this.esValorAdmitido(nivelDeficiencia, this.escalas.nd) ||
      !this.esValorAdmitido(nivelExposicion, this.escalas.ne) ||
      !this.esValorAdmitido(nivelConsecuencia, this.escalas.nc)
    ) {
      return null;
    }

    const nivel_probabilidad = nivelDeficiencia * nivelExposicion;
    const nivel_riesgo = nivel_probabilidad * nivelConsecuencia;
    const interpretacion_nr = this.interpretarNr(nivel_riesgo);
    if (!interpretacion_nr) {
      return null;
    }

    return {
      nivel_probabilidad,
      nivel_riesgo,
      interpretacion_nr,
      aceptabilidad: this.escalas.aceptabilidad[interpretacion_nr],
    };
  }

  interpretarNr(nivelRiesgo: number): InterpretacionNR | null {
    if (!this.escalas) {
      return null;
    }
    const rango = this.escalas.rangosNr.find(
      (item) => item.minimo <= nivelRiesgo && nivelRiesgo <= item.maximo
    );
    return rango?.interpretacion ?? null;
  }

  private esValorAdmitido(
    valor: number | null | undefined,
    admitidos: readonly number[]
  ): valor is number {
    return typeof valor === 'number' && admitidos.includes(valor);
  }
}
