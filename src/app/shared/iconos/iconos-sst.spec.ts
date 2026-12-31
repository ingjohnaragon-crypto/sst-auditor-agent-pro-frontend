import { ICONOS_SST } from './iconos-sst';

describe('ICONOS_SST', () => {
  it('should registrar iconos Phosphor con SVG', () => {
    expect(Object.keys(ICONOS_SST).length).toBeGreaterThan(10);
    expect(ICONOS_SST.phosphorHardHat).toContain('<svg');
    expect(ICONOS_SST.phosphorHouse).toContain('<svg');
    expect(ICONOS_SST.phosphorWarning).toContain('<svg');
  });
});
