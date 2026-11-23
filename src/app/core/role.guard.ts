import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';
import { AuthService } from './auth.service';

function redireccion(rol: string | null): string {
  return rol === 'admin' ? '/admin' : rol === 'estudiante' ? '/estudiante' : '/dashboard';
}

export const personalClinicoGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(AuthService)
    .miCuenta()
    .pipe(
      map((cuenta) =>
        cuenta.rol === 'admin' || cuenta.rol === 'especialista'
          ? true
          : router.createUrlTree([redireccion(cuenta.rol)]),
      ),
      catchError(() => of(router.createUrlTree(['/']))),
    );
};

export const estudianteGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(AuthService)
    .miCuenta()
    .pipe(
      map((cuenta) =>
        cuenta.rol === 'estudiante' ? true : router.createUrlTree([redireccion(cuenta.rol)]),
      ),
      catchError(() => of(router.createUrlTree(['/']))),
    );
};
