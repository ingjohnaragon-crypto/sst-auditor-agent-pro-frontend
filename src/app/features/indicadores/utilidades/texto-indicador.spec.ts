import { etiquetaSentido, textoIndicador, textoReglaSentido } from './texto-indicador';

describe('textoIndicador', () => {
  it('should mostrar el valor del API sin transformarlo', () => {
    expect(textoIndicador('2.00')).toBe('2.00');
    expect(textoIndicador(4)).toBe('4');
  });

  it('should devolver raya cuando no hay valor', () => {
    expect(textoIndicador(null)).toBe('—');
    expect(textoIndicador(undefined)).toBe('—');
    expect(textoIndicador('')).toBe('—');
  });
});

describe('textoReglaSentido', () => {
  it('should distinguir minimizar y maximizar', () => {
    expect(textoReglaSentido('MINIMIZAR')).toContain('no supera');
    expect(textoReglaSentido('MAXIMIZAR')).toContain('alcanza o supera');
    expect(etiquetaSentido('MINIMIZAR')).toBe('Minimizar');
    expect(etiquetaSentido('MAXIMIZAR')).toBe('Maximizar');
  });
});
