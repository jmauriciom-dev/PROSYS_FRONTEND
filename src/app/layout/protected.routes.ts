import { Routes } from '@angular/router';
import { adminGuard } from '../core/admin.guard';
import { estudianteGuard, personalClinicoGuard } from '../core/role.guard';
import { MainLayoutComponent } from './main-layout/main-layout';

export const PROTECTED_ROUTES: Routes = [
  {
    path: '',
    component: MainLayoutComponent,
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('../pages/dashboard/dashboard').then((modulo) => modulo.Dashboard),
        canActivate: [personalClinicoGuard],
      },
      {
        path: 'estudiante',
        loadComponent: () =>
          import('../pages/estudiante-dashboard/estudiante-dashboard').then(
            (modulo) => modulo.EstudianteDashboard,
          ),
        canActivate: [estudianteGuard],
      },
      {
        path: 'estudiante/consulta',
        loadComponent: () =>
          import('../pages/estudiante-consulta/estudiante-consulta').then(
            (modulo) => modulo.EstudianteConsulta,
          ),
        canActivate: [estudianteGuard],
      },
      {
        path: 'estudiante/diagnostico',
        loadComponent: () =>
          import('../pages/estudiante-diagnostico/estudiante-diagnostico').then(
            (modulo) => modulo.EstudianteDiagnostico,
          ),
        canActivate: [estudianteGuard],
      },
      {
        path: 'catalogo-cie10',
        loadComponent: () =>
          import('../pages/catalogo-cie10/catalogo-cie10').then((modulo) => modulo.CatalogoCie10),
      },
      {
        path: 'anatomia-respiratoria',
        loadComponent: () =>
          import('../pages/anatomia-respiratoria/anatomia-respiratoria').then(
            (modulo) => modulo.AnatomiaRespiratoria,
          ),
      },
      {
        path: 'consulta',
        loadComponent: () =>
          import('../pages/registro-consulta/registro-consulta').then(
            (modulo) => modulo.RegistroConsulta,
          ),
        canActivate: [personalClinicoGuard],
      },
      {
        path: 'pacientes',
        loadComponent: () =>
          import('../pages/pacientes/pacientes').then((modulo) => modulo.Pacientes),
        canActivate: [personalClinicoGuard],
      },
      {
        path: 'diagnostico',
        loadComponent: () =>
          import('../pages/diagnostico/diagnostico').then((modulo) => modulo.Diagnostico),
        canActivate: [personalClinicoGuard],
      },
      {
        path: 'diagnostico/conclusion',
        loadComponent: () =>
          import('../pages/diagnostico-conclusion/diagnostico-conclusion').then(
            (modulo) => modulo.DiagnosticoConclusion,
          ),
        canActivate: [personalClinicoGuard],
      },
      {
        path: 'historial',
        loadComponent: () =>
          import('../pages/historial/historial').then((modulo) => modulo.Historial),
        canActivate: [personalClinicoGuard],
      },
      {
        path: 'configuracion',
        loadComponent: () =>
          import('../pages/configuracion/configuracion').then((modulo) => modulo.Configuracion),
      },
      {
        path: 'epidemiologia',
        loadComponent: () =>
          import('../pages/epidemiologia/epidemiologia').then((modulo) => modulo.Epidemiologia),
        canActivate: [personalClinicoGuard],
      },
      {
        path: 'usuarios',
        loadComponent: () => import('../pages/usuarios/usuarios').then((modulo) => modulo.Usuarios),
        canActivate: [adminGuard],
      },
      {
        path: 'admin',
        loadComponent: () =>
          import('../pages/admin-dashboard/admin-dashboard').then(
            (modulo) => modulo.AdminDashboard,
          ),
        canActivate: [adminGuard],
      },
      {
        path: 'auditoria',
        loadComponent: () =>
          import('../pages/auditoria/auditoria').then((modulo) => modulo.Auditoria),
        canActivate: [adminGuard],
      },
      {
        path: 'admin/modelos-probabilisticos',
        loadComponent: () =>
          import('../pages/admin-modelos/admin-modelos').then((modulo) => modulo.AdminModelos),
        canActivate: [adminGuard],
      },
    ],
  },
];
