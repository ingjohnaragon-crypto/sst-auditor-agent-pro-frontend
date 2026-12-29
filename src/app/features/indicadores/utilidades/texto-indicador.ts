import type { SentidoMeta, ValorIndicador } from '../modelos';

/** Muestra el valor del API sin reconstruir la tasa. */
export function textoIndicador(valor: ValorIndicador | null | undefined): string {
  if (valor === null || valor === undefined || valor === '') {
    return '—';
  }
  return String(valor);
}

export function textoReglaSentido(sentido: SentidoMeta): string {
  if (sentido === 'MINIMIZAR') {
    return 'Se cumple si el proyectado no supera la meta.';
  }
  return 'Se cumple si el proyectado alcanza o supera la meta.';
}

export function etiquetaSentido(sentido: SentidoMeta): string {
  return sentido === 'MINIMIZAR' ? 'Minimizar' : 'Maximizar';
}
