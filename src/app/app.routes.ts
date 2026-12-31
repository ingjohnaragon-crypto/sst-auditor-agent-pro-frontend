import { Routes } from '@angular/router';

import { PaginaLoginComponent } from './features/auth/paginas/pagina-login/pagina-login.component';
import { PaginaAccesoDenegadoComponent } from './features/auth/paginas/pagina-acceso-denegado/pagina-acceso-denegado.component';
import { ShellComponent } from './layout/shell/shell.component';
import { guardAutenticacion } from './nucleo/auth/guard-autenticacion';
import { guardAterrizaje } from './nucleo/auth/guard-aterrizaje';
import { guardPermiso } from './nucleo/auth/guard-permiso';
import {
  ACCESOS_ADMINISTRAR,
  ARCHIVOS_VER,
  CONSULTA_NORMATIVA_VER,
  DIAGNOSTICO_VER,
  DOCUMENTOS_VER,
  INDICADORES_VER,
  INICIO_VER,
  MATRIZ_RIESGOS_VER,
  PARAMETRICAS_VER,
  PLANES_MEJORA_VER,
} from './nucleo/auth/constantes-permisos';

export const rutasApp: Routes = [
  { path: 'login', component: PaginaLoginComponent },
  { path: 'acceso-denegado', component: PaginaAccesoDenegadoComponent },
  {
    path: '',
    component: ShellComponent,
    canActivate: [guardAutenticacion],
    children: [
      {
        path: '',
        pathMatch: 'full',
        canActivate: [guardAterrizaje],
        component: PaginaAccesoDenegadoComponent,
      },
      {
        path: 'dashboard',
        canActivate: [guardPermiso],
        data: { permiso: INICIO_VER },
        loadComponent: () =>
          import('./features/dashboard/paginas/pagina-dashboard/pagina-dashboard.component').then(
            (modulo) => modulo.PaginaDashboardComponent
          ),
      },
      {
        path: 'matriz-riesgos',
        canActivate: [guardPermiso],
        data: { permiso: MATRIZ_RIESGOS_VER },
        loadComponent: () =>
          import('./features/matriz-riesgos/paginas/pagina-matriz-riesgos/pagina-matriz-riesgos.component').then(
            (modulo) => modulo.PaginaMatrizRiesgosComponent
          ),
      },
      {
        path: 'diagnostico',
        canActivate: [guardPermiso],
        data: { permiso: DIAGNOSTICO_VER },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/diagnostico/paginas/pagina-diagnostico/pagina-diagnostico.component').then(
                (modulo) => modulo.PaginaDiagnosticoComponent
              ),
          },
          {
            path: 'historico',
            loadComponent: () =>
              import('./features/diagnostico/paginas/pagina-historico-diagnostico/pagina-historico-diagnostico.component').then(
                (modulo) => modulo.PaginaHistoricoDiagnosticoComponent
              ),
          },
          {
            path: ':id',
            loadComponent: () =>
              import('./features/diagnostico/paginas/pagina-detalle-diagnostico/pagina-detalle-diagnostico.component').then(
                (modulo) => modulo.PaginaDetalleDiagnosticoComponent
              ),
          },
        ],
      },
      {
        path: 'planes-mejora/:autoevaluacionId',
        canActivate: [guardPermiso],
        data: { permisos: [PLANES_MEJORA_VER, DIAGNOSTICO_VER] },
        loadComponent: () =>
          import('./features/planes-mejora/paginas/pagina-plan-mejora/pagina-plan-mejora.component').then(
            (modulo) => modulo.PaginaPlanMejoraComponent
          ),
      },
      {
        path: 'archivos',
        canActivate: [guardPermiso],
        data: { permiso: ARCHIVOS_VER },
        loadComponent: () =>
          import('./features/archivos/paginas/pagina-archivos/pagina-archivos.component').then(
            (modulo) => modulo.PaginaArchivosComponent
          ),
      },
      {
        path: 'documentos',
        canActivate: [guardPermiso],
        data: { permiso: DOCUMENTOS_VER },
        loadComponent: () =>
          import('./features/documentos/paginas/pagina-documentos/pagina-documentos.component').then(
            (modulo) => modulo.PaginaDocumentosComponent
          ),
      },
      {
        path: 'indicadores',
        canActivate: [guardPermiso],
        data: { permiso: INDICADORES_VER },
        loadComponent: () =>
          import('./features/indicadores/paginas/pagina-indicadores/pagina-indicadores.component').then(
            (modulo) => modulo.PaginaIndicadoresComponent
          ),
      },
      {
        path: 'consulta-normativa',
        canActivate: [guardPermiso],
        data: { permiso: CONSULTA_NORMATIVA_VER },
        loadComponent: () =>
          import('./features/consulta-normativa/paginas/pagina-consulta-normativa/pagina-consulta-normativa.component').then(
            (modulo) => modulo.PaginaConsultaNormativaComponent
          ),
      },
      {
        path: 'parametricas',
        canActivate: [guardPermiso],
        data: { permiso: PARAMETRICAS_VER },
        children: [
          {
            path: '',
            loadComponent: () =>
              import('./features/parametricas/paginas/pagina-parametricas/pagina-parametricas.component').then(
                (modulo) => modulo.PaginaParametricasComponent
              ),
          },
          {
            path: ':codigo',
            loadComponent: () =>
              import('./features/parametricas/paginas/pagina-detalle-parametrica/pagina-detalle-parametrica.component').then(
                (modulo) => modulo.PaginaDetalleParametricaComponent
              ),
          },
        ],
      },
      {
        path: 'accesos',
        canActivate: [guardPermiso],
        data: { permiso: ACCESOS_ADMINISTRAR },
        loadComponent: () =>
          import('./features/accesos/paginas/pagina-accesos/pagina-accesos.component').then(
            (modulo) => modulo.PaginaAccesosComponent
          ),
      },
      // Wildcard dentro del shell: el guard evalúa la URL original, por lo que
      // un anónimo conserva returnUrl con la ruta que pidió.
      { path: '**', redirectTo: '' },
    ],
  },
];
