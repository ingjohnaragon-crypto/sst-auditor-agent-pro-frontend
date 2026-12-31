import type { VigenciaActivaParametrica } from '../../parametricas/modelos';
import type { AceptabilidadRiesgo, InterpretacionNR } from '../modelos';
import type { EscalasGtc45, RangoNrGtc45 } from '../modelos/escalas-gtc45.model';

const INTERPRETACIONES: readonly InterpretacionNR[] = ['I', 'II', 'III', 'IV'];

export function construirEscalasGtc45(
  vigentes: readonly VigenciaActivaParametrica[]
): EscalasGtc45 {
  const porCodigo = new Map(vigentes.map((item) => [item.codigo, item.valor]));
  const nd = conjuntoEnteros(porCodigo.get('gtc45.nd'), 'gtc45.nd');
  const ne = conjuntoEnteros(porCodigo.get('gtc45.ne'), 'gtc45.ne');
  const nc = conjuntoEnteros(porCodigo.get('gtc45.nc'), 'gtc45.nc');
  const umbrales = porCodigo.get('gtc45.umbrales_nr');
  if (!esObjeto(umbrales)) {
    throw new Error('La vigencia GTC 45 no trae umbrales de NR.');
  }
  return {
    nd,
    ne,
    nc,
    rangosNr: rangosNr(umbrales['rangos']),
    aceptabilidad: mapaAceptabilidad(umbrales['aceptabilidad']),
  };
}

function conjuntoEnteros(valor: unknown, codigo: string): number[] {
  if (!Array.isArray(valor) || valor.length === 0) {
    throw new Error(`La vigencia ${codigo} no trae una lista de enteros.`);
  }
  const enteros = valor.map((item) => {
    if (typeof item !== 'number' || !Number.isInteger(item)) {
      throw new Error(`La vigencia ${codigo} solo admite enteros.`);
    }
    return item;
  });
  return [...new Set(enteros)].sort((a, b) => b - a);
}

function rangosNr(valor: unknown): RangoNrGtc45[] {
  if (!Array.isArray(valor) || valor.length === 0) {
    throw new Error('gtc45.umbrales_nr.rangos debe ser una lista.');
  }
  return valor.map((item) => {
    if (!esObjeto(item)) {
      throw new Error('Cada rango de NR debe ser un objeto.');
    }
    const interpretacion = item['interpretacion'];
    const minimo = item['minimo'];
    const maximo = item['maximo'];
    if (!esInterpretacion(interpretacion) || !esEntero(minimo) || !esEntero(maximo)) {
      throw new Error('Cada rango de NR exige interpretación, mínimo y máximo.');
    }
    return { interpretacion, minimo, maximo };
  });
}

function mapaAceptabilidad(valor: unknown): Record<InterpretacionNR, AceptabilidadRiesgo> {
  if (!esObjeto(valor)) {
    throw new Error('gtc45.umbrales_nr.aceptabilidad debe ser un objeto.');
  }
  const mapa = {} as Record<InterpretacionNR, AceptabilidadRiesgo>;
  for (const clave of INTERPRETACIONES) {
    const codigo = valor[clave];
    if (!esAceptabilidad(codigo)) {
      throw new Error(`Falta aceptabilidad para la interpretación ${clave}.`);
    }
    mapa[clave] = codigo;
  }
  return mapa;
}

function esObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null && !Array.isArray(valor);
}

function esEntero(valor: unknown): valor is number {
  return typeof valor === 'number' && Number.isInteger(valor);
}

function esInterpretacion(valor: unknown): valor is InterpretacionNR {
  return valor === 'I' || valor === 'II' || valor === 'III' || valor === 'IV';
}

function esAceptabilidad(valor: unknown): valor is AceptabilidadRiesgo {
  return (
    valor === 'NO_ACEPTABLE' ||
    valor === 'ACEPTABLE_CON_CONTROL' ||
    valor === 'MEJORABLE' ||
    valor === 'ACEPTABLE'
  );
}
