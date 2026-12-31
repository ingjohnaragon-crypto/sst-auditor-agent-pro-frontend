import type { GrupoParametricasNorma, ParametroNormativo } from '../modelos';

const ORDEN_NORMAS = ['GTC45', 'RES312', 'INDICADORES'];

export function agruparParametricasPorNorma(
  parametros: readonly ParametroNormativo[]
): GrupoParametricasNorma[] {
  const porNorma = new Map<string, ParametroNormativo[]>();
  for (const parametro of parametros) {
    const grupo = porNorma.get(parametro.norma_origen) ?? [];
    grupo.push(parametro);
    porNorma.set(parametro.norma_origen, grupo);
  }

  const normas = [...porNorma.keys()].sort((a, b) => {
    const indiceA = ORDEN_NORMAS.indexOf(a);
    const indiceB = ORDEN_NORMAS.indexOf(b);
    if (indiceA === -1 && indiceB === -1) {
      return a.localeCompare(b);
    }
    if (indiceA === -1) {
      return 1;
    }
    if (indiceB === -1) {
      return -1;
    }
    return indiceA - indiceB;
  });

  return normas.map((norma) => ({
    norma,
    parametros: [...(porNorma.get(norma) ?? [])].sort((a, b) => a.codigo.localeCompare(b.codigo)),
  }));
}

export function formatearValorParametrica(valor: unknown): string {
  return JSON.stringify(valor, null, 2);
}
