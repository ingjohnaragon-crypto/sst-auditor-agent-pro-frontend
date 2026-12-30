import { rutasApp } from './app.routes';
import { ROLES_AUDITORIA_SENSIBLE } from './nucleo/auth/constantes-roles';

describe('rutasApp', () => {
  it('should definir login y acceso-denegado fuera del shell', () => {
    const paths = rutasApp.map((r) => r.path);
    expect(paths).toEqual(expect.arrayContaining(['', 'login', 'acceso-denegado']));
  });

  it('should proteger el shell y redirigir su raiz al dashboard', () => {
    const shell = rutasApp.find((r) => r.path === '');
    const raiz = shell?.children?.find((r) => r.path === '');
    const dashboard = shell?.children?.find((r) => r.path === 'dashboard');

    expect(shell?.canActivate?.length).toBe(1);
    expect(raiz?.redirectTo).toBe('dashboard');
    expect(dashboard?.loadComponent).toBeDefined();
  });

  it('should definir las rutas de diagnostico antes del wildcard', () => {
    const shell = rutasApp.find((r) => r.path === '');
    const diagnostico = shell?.children?.find((r) => r.path === 'diagnostico');
    const historico = diagnostico?.children?.find((r) => r.path === 'historico');
    const detalle = diagnostico?.children?.find((r) => r.path === ':id');
    const wildcardIndex = shell?.children?.findIndex((r) => r.path === '**') ?? -1;
    const diagnosticoIndex = shell?.children?.findIndex((r) => r.path === 'diagnostico') ?? -1;
    const historicoIndex = diagnostico?.children?.findIndex((r) => r.path === 'historico') ?? -1;
    const detalleIndex = diagnostico?.children?.findIndex((r) => r.path === ':id') ?? -1;

    expect(diagnostico?.children?.[0]?.loadComponent).toBeDefined();
    expect(historico?.loadComponent).toBeDefined();
    expect(detalle?.loadComponent).toBeDefined();
    expect(diagnosticoIndex).toBeGreaterThanOrEqual(0);
    expect(diagnosticoIndex).toBeLessThan(wildcardIndex);
    expect(historicoIndex).toBeGreaterThanOrEqual(0);
    expect(historicoIndex).toBeLessThan(detalleIndex);
  });

  it('should definir la ruta de indicadores antes del wildcard', () => {
    const shell = rutasApp.find((r) => r.path === '');
    const indicadores = shell?.children?.find((r) => r.path === 'indicadores');
    const wildcardIndex = shell?.children?.findIndex((r) => r.path === '**') ?? -1;
    const indicadoresIndex = shell?.children?.findIndex((r) => r.path === 'indicadores') ?? -1;

    expect(indicadores?.loadComponent).toBeDefined();
    expect(indicadoresIndex).toBeGreaterThanOrEqual(0);
    expect(indicadoresIndex).toBeLessThan(wildcardIndex);
  });

  it('should definir la ruta de consulta normativa antes del wildcard', () => {
    const shell = rutasApp.find((r) => r.path === '');
    const consulta = shell?.children?.find((r) => r.path === 'consulta-normativa');
    const wildcardIndex = shell?.children?.findIndex((r) => r.path === '**') ?? -1;
    const consultaIndex = shell?.children?.findIndex((r) => r.path === 'consulta-normativa') ?? -1;

    expect(consulta?.loadComponent).toBeDefined();
    expect(consultaIndex).toBeGreaterThanOrEqual(0);
    expect(consultaIndex).toBeLessThan(wildcardIndex);
  });

  it('should restringir ejemplo-sensible a roles de auditoria sensible', () => {
    const shell = rutasApp.find((r) => r.path === '');
    const sensible = shell?.children?.find((r) => r.path === 'ejemplo-sensible');

    expect(sensible?.data?.['rolesPermitidos']).toEqual([...ROLES_AUDITORIA_SENSIBLE]);
    expect(sensible?.canActivate?.length).toBe(1);
  });

  it('should manejar el wildcard dentro del shell para preservar returnUrl', () => {
    const shell = rutasApp.find((r) => r.path === '');
    const wildcard = shell?.children?.find((r) => r.path === '**');

    expect(wildcard?.redirectTo).toBe('dashboard');
    expect(rutasApp.find((r) => r.path === '**')).toBeUndefined();
  });
});
