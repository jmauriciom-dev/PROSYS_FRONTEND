import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { MainLayoutComponent } from './layout/main-layout/main-layout';
import { RegistroConsulta } from './pages/registro-consulta/registro-consulta';
import { Pacientes } from './pages/pacientes/pacientes';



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
            }
        ]
    }
];
