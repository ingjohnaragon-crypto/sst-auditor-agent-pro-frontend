import type { ParametroNormativo } from '../modelos';
import { agruparParametricasPorNorma, formatearValorParametrica } from './agrupar-parametricas';

describe('agruparParametricasPorNorma', () => {
  it('should agrupar por norma en el orden GTC45 RES312 INDICADORES', () => {
    const parametros: ParametroNormativo[] = [
      {
        id: '2',
        codigo: 'res312.pesos',
        norma_origen: 'RES312',
        nombre: 'Pesos',
        vigencia_activa: null,
      },
      {
        id: '1',
        codigo: 'gtc45.ne',
        norma_origen: 'GTC45',
        nombre: 'NE',
        vigencia_activa: null,
      },
      {
        id: '3',
        codigo: 'gtc45.nd',
        norma_origen: 'GTC45',
        nombre: 'ND',
        vigencia_activa: null,
      },
    ];

    const grupos = agruparParametricasPorNorma(parametros);

    expect(grupos.map((grupo) => grupo.norma)).toEqual(['GTC45', 'RES312']);
    expect(grupos[0].parametros.map((item) => item.codigo)).toEqual(['gtc45.nd', 'gtc45.ne']);
  });

  it('should ordenar normas desconocidas al final', () => {
    const grupos = agruparParametricasPorNorma([
      {
        id: '9',
        codigo: 'otra.b',
        norma_origen: 'ZETA',
        nombre: 'B',
        vigencia_activa: null,
      },
      {
        id: '8',
        codigo: 'otra.a',
        norma_origen: 'ALFA',
        nombre: 'A',
        vigencia_activa: null,
      },
      {
        id: '1',
        codigo: 'gtc45.nd',
        norma_origen: 'GTC45',
        nombre: 'ND',
        vigencia_activa: null,
      },
    ]);

    expect(grupos.map((grupo) => grupo.norma)).toEqual(['GTC45', 'ALFA', 'ZETA']);
  });

  it('should formatear el valor JSON', () => {
    expect(formatearValorParametrica([10, 6])).toContain('10');
  });
});
