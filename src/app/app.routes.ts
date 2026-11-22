import {
  Routes,
} from '@angular/router';

import {
  Login,
} from './pages/login/login';

import {
  Dashboard,
} from './pages/dashboard/dashboard';

import {
  MainLayoutComponent,
} from './layout/main-layout/main-layout';

import {
  RegistroConsulta,
} from './pages/registro-consulta/registro-consulta';

import {
  Pacientes,
} from './pages/pacientes/pacientes';

import {
  Diagnostico,
} from './pages/diagnostico/diagnostico';

import {
  Usuarios,
} from './pages/usuarios/usuarios';

import {
  AdminDashboard,
} from './pages/admin-dashboard/admin-dashboard';

import {
  Auditoria,
} from './pages/auditoria/auditoria';

import {
  authGuard,
} from './core/auth.guard';

import {
  adminGuard,
} from './core/admin.guard';

import {
  DiagnosticoConclusion,
} from './pages/diagnostico-conclusion/diagnostico-conclusion';

import {
  Historial,
} from './pages/historial/historial';

export const routes: Routes = [
  // Pantalla de inicio de sesión sin menú.
  {
    path: '',
    component: Login,
  },

  // Área interna protegida del sistema.
  {
    path: '',
    component: MainLayoutComponent,
    canActivate: [
      authGuard,
    ],
    children: [
      {
        path: 'dashboard',
        component: Dashboard,
      },
      {
        path: 'catalogo-cie10',
        loadComponent: () => import('./pages/catalogo-cie10/catalogo-cie10').then((modulo) => modulo.CatalogoCie10),
      },
      {
        path: 'consulta',
        component: RegistroConsulta,
      },
      {
        path: 'pacientes',
        component: Pacientes,
      },
      {
        path: 'diagnostico',
        component: Diagnostico,
      },
      {
        path: 'diagnostico/conclusion',
        component: DiagnosticoConclusion,
      },
      {
        path: 'historial',
        component: Historial,
      },
      {
        path: 'configuracion',
        loadComponent: () => import('./pages/configuracion/configuracion').then((modulo) => modulo.Configuracion),
      },
      {
        path: 'epidemiologia',
        loadComponent: () =>
          import('./pages/epidemiologia/epidemiologia').then(
            (modulo) => modulo.Epidemiologia,
          ),
      },
      {
        path: 'usuarios',
        component: Usuarios,
        canActivate: [
          adminGuard,
        ],
      },
      {
        path: 'admin',
        component: AdminDashboard,
        canActivate: [
          adminGuard,
        ],
      },
      {
        path: 'auditoria',
        component: Auditoria,
        canActivate: [
          adminGuard,
        ],
      },
      {
        path: 'admin/modelos-probabilisticos',
        loadComponent: () =>
          import('./pages/admin-modelos/admin-modelos').then(
            (m) => m.AdminModelos,
          ),
        canActivate: [
          adminGuard,
        ],
      },
    ],
  },

  // Ruta no reconocida.
  {
    path: '**',
    redirectTo: '',
  },


];
