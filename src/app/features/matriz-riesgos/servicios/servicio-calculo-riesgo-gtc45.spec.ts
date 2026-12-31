import type { EscalasGtc45 } from '../modelos';
import { ServicioCalculoRiesgoGtc45 } from './servicio-calculo-riesgo-gtc45';

const ESCALAS_SEMILLA: EscalasGtc45 = {
  nd: [10, 6, 2, 0],
  ne: [4, 3, 2, 1],
  nc: [100, 60, 25, 10],
  rangosNr: [
    { interpretacion: 'I', minimo: 600, maximo: 4000 },
    { interpretacion: 'II', minimo: 150, maximo: 500 },
    { interpretacion: 'III', minimo: 40, maximo: 120 },
    { interpretacion: 'IV', minimo: 0, maximo: 20 },
  ],
  aceptabilidad: {
    I: 'NO_ACEPTABLE',
    II: 'ACEPTABLE_CON_CONTROL',
    III: 'MEJORABLE',
    IV: 'ACEPTABLE',
  },
};

describe('ServicioCalculoRiesgoGtc45', () => {
  const servicio = new ServicioCalculoRiesgoGtc45();

  beforeEach(() => {
    servicio.cargarEscalas(ESCALAS_SEMILLA);
  });

  it('should calcular caso extremo I / NO_ACEPTABLE', () => {
    expect(servicio.calcular(10, 4, 100)).toEqual({
      nivel_probabilidad: 40,
      nivel_riesgo: 4000,
      interpretacion_nr: 'I',
      aceptabilidad: 'NO_ACEPTABLE',
    });
  });

  it('should calcular caso II / ACEPTABLE_CON_CONTROL', () => {
    expect(servicio.calcular(10, 3, 10)).toEqual({
      nivel_probabilidad: 30,
      nivel_riesgo: 300,
      interpretacion_nr: 'II',
      aceptabilidad: 'ACEPTABLE_CON_CONTROL',
    });
  });

  it('should calcular caso III / MEJORABLE', () => {
    expect(servicio.calcular(2, 2, 25)).toEqual({
      nivel_probabilidad: 4,
      nivel_riesgo: 100,
      interpretacion_nr: 'III',
      aceptabilidad: 'MEJORABLE',
    });
  });

  it('should aplicar D1: ND=0 produce IV / ACEPTABLE', () => {
    expect(servicio.calcular(0, 4, 100)).toEqual({
      nivel_probabilidad: 0,
      nivel_riesgo: 0,
      interpretacion_nr: 'IV',
      aceptabilidad: 'ACEPTABLE',
    });
  });

  it('should devolver null ante valores fuera de la vigencia', () => {
    expect(servicio.calcular(5, 4, 100)).toBeNull();
    expect(servicio.calcular(10, 5, 100)).toBeNull();
    expect(servicio.calcular(10, 4, 50)).toBeNull();
    expect(servicio.calcular(null, 4, 100)).toBeNull();
    expect(servicio.calcular(undefined, 4, 100)).toBeNull();
  });

  it('should devolver null si NR cae fuera de los rangos de la vigencia', () => {
    expect(servicio.interpretarNr(30)).toBeNull();
    expect(servicio.interpretarNr(130)).toBeNull();
    expect(servicio.interpretarNr(550)).toBeNull();
  });

  it('should no calcular si las escalas no estan cargadas', () => {
    servicio.limpiarEscalas();
    expect(servicio.escalasCargadas()).toBeNull();
    expect(servicio.calcular(10, 4, 100)).toBeNull();
    expect(servicio.interpretarNr(4000)).toBeNull();
  });

  it('should aceptar un ND nuevo de la vigencia cargada', () => {
    servicio.cargarEscalas({
      ...ESCALAS_SEMILLA,
      nd: [10, 6, 5, 2, 0],
    });
    expect(servicio.calcular(5, 4, 10)?.nivel_probabilidad).toBe(20);
  });
});
