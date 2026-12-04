import {
  dispararDescargaBlob,
  formatearTamanoBytes,
  nombreDesdeContentDisposition,
} from './formato-archivo';

describe('formato-archivo', () => {
  it('should formatear bytes, KB y MB', () => {
    expect(formatearTamanoBytes(512)).toBe('512 B');
    expect(formatearTamanoBytes(2048)).toBe('2.0 KB');
    expect(formatearTamanoBytes(2 * 1024 * 1024)).toBe('2.0 MB');
  });

  it('should disparar descarga con object URL', () => {
    const createObjectURL = jest.fn(() => 'blob:mock');
    const revokeObjectURL = jest.fn();
    Object.defineProperty(URL, 'createObjectURL', { configurable: true, value: createObjectURL });
    Object.defineProperty(URL, 'revokeObjectURL', { configurable: true, value: revokeObjectURL });

    const click = jest.fn();
    const appendChild = jest.spyOn(document.body, 'appendChild').mockImplementation((n) => n);
    const remove = jest.fn();
    const createElement = jest.spyOn(document, 'createElement').mockReturnValue({
      href: '',
      download: '',
      rel: '',
      click,
      remove,
    } as unknown as HTMLAnchorElement);

    dispararDescargaBlob(new Blob(['x']), 'acta.pdf');

    expect(createObjectURL).toHaveBeenCalled();
    expect(click).toHaveBeenCalled();
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:mock');
    createElement.mockRestore();
    appendChild.mockRestore();
  });

  describe('nombreDesdeContentDisposition', () => {
    it('should usar fallback si no hay header', () => {
      expect(nombreDesdeContentDisposition(null, 'reporte.pdf')).toBe('reporte.pdf');
      expect(nombreDesdeContentDisposition('  ', 'reporte.pdf')).toBe('reporte.pdf');
    });

    it('should parsear filename entre comillas', () => {
      expect(
        nombreDesdeContentDisposition(
          'attachment; filename="evaluacion-inicial.pdf"',
          'fallback.pdf'
        )
      ).toBe('evaluacion-inicial.pdf');
    });

    it('should preferir filename* UTF-8', () => {
      expect(
        nombreDesdeContentDisposition(
          "attachment; filename=\"plain.pdf\"; filename*=UTF-8''acta%20COPASST.pdf",
          'fallback.pdf'
        )
      ).toBe('acta COPASST.pdf');
    });

    it('should parsear filename sin comillas', () => {
      expect(
        nombreDesdeContentDisposition('attachment; filename=reporte-ejecutivo.pdf', 'x.pdf')
      ).toBe('reporte-ejecutivo.pdf');
    });
  });
});
