import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { Dashboard } from './pages/dashboard/dashboard';
import { MainLayoutComponent } from './layout/main-layout/main-layout';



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
            }
        ]
    }
];
