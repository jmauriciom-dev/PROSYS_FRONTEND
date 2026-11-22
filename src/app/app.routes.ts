import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { Login } from './pages/login/login';

export const routes: Routes = [
  // Pantalla de inicio de sesión sin menú (carga inicial directa sin cascada de red).
  {
    path: '',
    pathMatch: 'full',
    component: Login,
  },

  // Área interna protegida cargada de forma perezosa (layout y páginas).
  {
    path: '',
    canActivate: [authGuard],
    loadChildren: () =>
      import('./layout/protected.routes').then((modulo) => modulo.PROTECTED_ROUTES),
  },

  // Ruta no reconocida.
  {
    path: '**',
    redirectTo: '',
  },
];
