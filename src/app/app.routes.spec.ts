import { rutasApp } from './app.routes';
import { guardPermiso } from './nucleo/auth/guard-permiso';
import {
  ARCHIVOS_VER,
  CONSULTA_NORMATIVA_VER,
  DIAGNOSTICO_VER,
  DOCUMENTOS_VER,
  INDICADORES_VER,
  INICIO_VER,
  MATRIZ_RIESGOS_VER,
  PLANES_MEJORA_VER,
  ACCESOS_ADMINISTRAR,
  PARAMETRICAS_VER,
} from './nucleo/auth/constantes-permisos';

describe('rutasApp', () => {
  it('should definir login y acceso-denegado fuera del shell', () => {
    const paths = rutasApp.map((r) => r.path);
    expect(paths).toEqual(expect.arrayContaining(['', 'login', 'acceso-denegado']));
  });

  it('should proteger el shell y aterrizar su raiz en el primer modulo permitido', () => {
    const shell = rutasApp.find((r) => r.path === '');
    const raiz = shell?.children?.find((r) => r.path === '');
    const dashboard = shell?.children?.find((r) => r.path === 'dashboard');

    expect(shell?.canActivate?.length).toBe(1);
    expect(raiz?.canActivate?.length).toBe(1);
    expect(dashboard?.loadComponent).toBeDefined();
    expect(dashboard?.data?.['permiso']).toBe(INICIO_VER);
    expect(dashboard?.canActivate).toEqual([guardPermiso]);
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

    expect(diagnostico?.data?.['permiso']).toBe(DIAGNOSTICO_VER);
    expect(diagnostico?.children?.[0]?.loadComponent).toBeDefined();
    expect(historico?.loadComponent).toBeDefined();
    expect(detalle?.loadComponent).toBeDefined();
    expect(diagnosticoIndex).toBeGreaterThanOrEqual(0);
    expect(diagnosticoIndex).toBeLessThan(wildcardIndex);
    expect(historicoIndex).toBeGreaterThanOrEqual(0);
    expect(historicoIndex).toBeLessThan(detalleIndex);
  });

  it('should exigir planes_mejora.ver y diagnostico.ver en el plan de mejora', () => {
    const shell = rutasApp.find((r) => r.path === '');
    const plan = shell?.children?.find((r) => r.path === 'planes-mejora/:autoevaluacionId');
    expect(plan?.data?.['permisos']).toEqual([PLANES_MEJORA_VER, DIAGNOSTICO_VER]);
  });

  it('should definir la ruta de indicadores antes del wildcard', () => {
    const shell = rutasApp.find((r) => r.path === '');
    const indicadores = shell?.children?.find((r) => r.path === 'indicadores');
    const wildcardIndex = shell?.children?.findIndex((r) => r.path === '**') ?? -1;
    const indicadoresIndex = shell?.children?.findIndex((r) => r.path === 'indicadores') ?? -1;

    expect(indicadores?.loadComponent).toBeDefined();
    expect(indicadores?.data?.['permiso']).toBe(INDICADORES_VER);
    expect(indicadoresIndex).toBeGreaterThanOrEqual(0);
    expect(indicadoresIndex).toBeLessThan(wildcardIndex);
  });

  it('should definir la ruta de consulta normativa antes del wildcard', () => {
    const shell = rutasApp.find((r) => r.path === '');
    const consulta = shell?.children?.find((r) => r.path === 'consulta-normativa');
    const wildcardIndex = shell?.children?.findIndex((r) => r.path === '**') ?? -1;
    const consultaIndex = shell?.children?.findIndex((r) => r.path === 'consulta-normativa') ?? -1;

    expect(consulta?.loadComponent).toBeDefined();
    expect(consulta?.data?.['permiso']).toBe(CONSULTA_NORMATIVA_VER);
    expect(consultaIndex).toBeGreaterThanOrEqual(0);
    expect(consultaIndex).toBeLessThan(wildcardIndex);
  });

  it('should proteger matriz, archivos y documentos con su permiso de ver', () => {
    const shell = rutasApp.find((r) => r.path === '');
    expect(shell?.children?.find((r) => r.path === 'matriz-riesgos')?.data?.['permiso']).toBe(
      MATRIZ_RIESGOS_VER
    );
    expect(shell?.children?.find((r) => r.path === 'archivos')?.data?.['permiso']).toBe(ARCHIVOS_VER);
    expect(shell?.children?.find((r) => r.path === 'documentos')?.data?.['permiso']).toBe(
      DOCUMENTOS_VER
    );
  });

  it('should proteger parametricas con parametricas.ver', () => {
    const shell = rutasApp.find((r) => r.path === '');
    const parametricas = shell?.children?.find((r) => r.path === 'parametricas');
    const wildcardIndex = shell?.children?.findIndex((r) => r.path === '**') ?? -1;
    const parametricasIndex = shell?.children?.findIndex((r) => r.path === 'parametricas') ?? -1;

    expect(parametricas?.data?.['permiso']).toBe(PARAMETRICAS_VER);
    expect(parametricas?.canActivate).toEqual([guardPermiso]);
    expect(parametricas?.children?.[0]?.loadComponent).toBeDefined();
    expect(parametricas?.children?.[1]?.path).toBe(':codigo');
    expect(parametricasIndex).toBeGreaterThanOrEqual(0);
    expect(parametricasIndex).toBeLessThan(wildcardIndex);
  });

  it('should proteger accesos con accesos.administrar', () => {
    const shell = rutasApp.find((r) => r.path === '');
    const accesos = shell?.children?.find((r) => r.path === 'accesos');
    const wildcardIndex = shell?.children?.findIndex((r) => r.path === '**') ?? -1;
    const accesosIndex = shell?.children?.findIndex((r) => r.path === 'accesos') ?? -1;

    expect(accesos?.loadComponent).toBeDefined();
    expect(accesos?.data?.['permiso']).toBe(ACCESOS_ADMINISTRAR);
    expect(accesos?.canActivate).toEqual([guardPermiso]);
    expect(accesosIndex).toBeGreaterThanOrEqual(0);
    expect(accesosIndex).toBeLessThan(wildcardIndex);
  });

  it('should retirar la ruta de demostracion ejemplo-sensible', () => {
    const shell = rutasApp.find((r) => r.path === '');
    expect(shell?.children?.find((r) => r.path === 'ejemplo-sensible')).toBeUndefined();
  });

  it('should manejar el wildcard dentro del shell para preservar returnUrl', () => {
    const shell = rutasApp.find((r) => r.path === '');
    const wildcard = shell?.children?.find((r) => r.path === '**');

    expect(wildcard?.redirectTo).toBe('');
    expect(rutasApp.find((r) => r.path === '**')).toBeUndefined();
  });
});
