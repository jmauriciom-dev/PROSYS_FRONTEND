import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { MainLayoutComponent } from './layout/main-layout/main-layout';
import { RegistroConsulta } from './pages/registro-consulta/registro-consulta';
import { Pacientes } from './pages/pacientes/pacientes';
import { authGuard } from './core/auth.guard';
import { Usuarios } from './pages/usuarios/usuarios';
import { adminGuard } from './core/admin.guard';
import { AdminDashboard } from './pages/admin-dashboard/admin-dashboard';
import { Auditoria } from './pages/auditoria/auditoria';

export const routes: Routes = [

    // Pantalla de inicio de sesión (sin menú)
    {
        path:'',
        component: Login,
    },

    // Área interna del sistema
    {
        path:'',
        component: MainLayoutComponent,
        canActivate: [authGuard],

                children:[
            {
                path:'dashboard',
                component: Dashboard
            },
            {
                path:'consulta',
                component: RegistroConsulta
            },
            {
                path:'pacientes',
                component: Pacientes
            },
            {
                path:'usuarios',
                component: Usuarios,
                canActivate: [adminGuard]
            },
            {
                path:'admin',
                component: AdminDashboard,
                canActivate: [adminGuard]
            },
            {
                path:'auditoria',
                component: Auditoria,
                canActivate: [adminGuard]
            }
        ]
    }
];
