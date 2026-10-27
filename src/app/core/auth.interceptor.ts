import { inject } from '@angular/core';
import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from './auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  const token = auth.obtenerToken();
  const esLogin = req.url.includes('/auth/login');

  // Pega el token en cada petición (menos en el login)
  const peticion =
    token && !esLogin
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(peticion).pipe(
    catchError((err: HttpErrorResponse) => {
      // Token vencido o cuenta ya no aprobada: cerrar sesión y volver al login
      if (err.status === 401 && !esLogin) {
        auth.cerrarSesion();
        router.navigate(['/']);
      }
      return throwError(() => err);
    })
  );
};