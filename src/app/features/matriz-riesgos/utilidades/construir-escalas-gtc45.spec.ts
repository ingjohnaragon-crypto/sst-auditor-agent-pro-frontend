import type { VigenciaActivaParametrica } from '../../parametricas/modelos';
import { construirEscalasGtc45 } from './construir-escalas-gtc45';

function vigencia(codigo: string, valor: unknown): VigenciaActivaParametrica {
  return {
    codigo,
    norma_origen: 'GTC45',
    vigencia_id: 'v1',
    vigencia_desde: '2012-01-01',
    vigencia_hasta: null,
    valor,
  };
}

const UMBRALES = {
  rangos: [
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

const SEMILLA: VigenciaActivaParametrica[] = [
  vigencia('gtc45.nd', [10, 6, 2, 0]),
  vigencia('gtc45.ne', [4, 3, 2, 1]),
  vigencia('gtc45.nc', [100, 60, 25, 10]),
  vigencia('gtc45.umbrales_nr', UMBRALES),
];

describe('construirEscalasGtc45', () => {
  it('should armar las escalas de la semilla', () => {
    const escalas = construirEscalasGtc45(SEMILLA);
    expect(escalas.nd).toEqual([10, 6, 2, 0]);
    expect(escalas.rangosNr[0].interpretacion).toBe('I');
    expect(escalas.aceptabilidad.IV).toBe('ACEPTABLE');
  });

  it('should rechazar una vigencia incompleta', () => {
    expect(() => construirEscalasGtc45([vigencia('gtc45.nd', [10])])).toThrow();
  });

  it('should rechazar enteros inválidos y umbrales mal formados', () => {
    expect(() =>
      construirEscalasGtc45([
        vigencia('gtc45.nd', [10, 'x']),
        vigencia('gtc45.ne', [4, 3, 2, 1]),
        vigencia('gtc45.nc', [100, 60, 25, 10]),
        vigencia('gtc45.umbrales_nr', UMBRALES),
      ])
    ).toThrow('solo admite enteros');

    expect(() =>
      construirEscalasGtc45([
        vigencia('gtc45.nd', [10, 6, 2, 0]),
        vigencia('gtc45.ne', [4, 3, 2, 1]),
        vigencia('gtc45.nc', [100, 60, 25, 10]),
        vigencia('gtc45.umbrales_nr', null),
      ])
    ).toThrow('umbrales');

    expect(() =>
      construirEscalasGtc45([
        vigencia('gtc45.nd', [10, 6, 2, 0]),
        vigencia('gtc45.ne', [4, 3, 2, 1]),
        vigencia('gtc45.nc', [100, 60, 25, 10]),
        vigencia('gtc45.umbrales_nr', { rangos: [], aceptabilidad: UMBRALES.aceptabilidad }),
      ])
    ).toThrow('rangos');

    expect(() =>
      construirEscalasGtc45([
        vigencia('gtc45.nd', [10, 6, 2, 0]),
        vigencia('gtc45.ne', [4, 3, 2, 1]),
        vigencia('gtc45.nc', [100, 60, 25, 10]),
        vigencia('gtc45.umbrales_nr', { rangos: ['I'], aceptabilidad: UMBRALES.aceptabilidad }),
      ])
    ).toThrow('objeto');

    expect(() =>
      construirEscalasGtc45([
        vigencia('gtc45.nd', [10, 6, 2, 0]),
        vigencia('gtc45.ne', [4, 3, 2, 1]),
        vigencia('gtc45.nc', [100, 60, 25, 10]),
        vigencia('gtc45.umbrales_nr', {
          rangos: [{ interpretacion: 'V', minimo: 1, maximo: 2 }],
          aceptabilidad: UMBRALES.aceptabilidad,
        }),
      ])
    ).toThrow('interpretación');

    expect(() =>
      construirEscalasGtc45([
        vigencia('gtc45.nd', [10, 6, 2, 0]),
        vigencia('gtc45.ne', [4, 3, 2, 1]),
        vigencia('gtc45.nc', [100, 60, 25, 10]),
        vigencia('gtc45.umbrales_nr', { rangos: UMBRALES.rangos, aceptabilidad: [] }),
      ])
    ).toThrow('aceptabilidad');

    expect(() =>
      construirEscalasGtc45([
        vigencia('gtc45.nd', [10, 6, 2, 0]),
        vigencia('gtc45.ne', [4, 3, 2, 1]),
        vigencia('gtc45.nc', [100, 60, 25, 10]),
        vigencia('gtc45.umbrales_nr', {
          rangos: UMBRALES.rangos,
          aceptabilidad: { I: 'NO_ACEPTABLE', II: 'ACEPTABLE_CON_CONTROL', III: 'MEJORABLE' },
        }),
      ])
    ).toThrow('IV');
  });
});
