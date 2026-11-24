import {
  HttpClient,
} from '@angular/common/http';

import {
  inject,
  Injectable,
} from '@angular/core';

import {
  catchError,
  EMPTY,
  Observable,
  of,
  shareReplay,
  tap,
  throwError,
} from 'rxjs';

import {
  API_CONFIG,
} from './config/api';


const API_URL = API_CONFIG.baseUrl;

const CLAVE_TOKEN = 'prosys_token';


export interface TokenResponse {
  access_token: string;
  token_type: string;
  cuenta?: Cuenta | null;
}


export interface RegistroDatos {
  email: string;
  password: string;
  nombres: string;
  apellidos: string;
  num_dni: string;
  celular: string;
  colegiatura?: string | null;
}

export interface RegistroEstudianteDatos {
  email: string;
  password: string;
  nombres: string;
  apellidos: string;
}


export interface Cuenta {
  id_usuario: number;
  email: string | null;
  estado: string;
  rol: string | null;
  nombres: string | null;
  apellidos: string | null;
}


@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private readonly http = inject(
    HttpClient,
  );

  private cuentaCache$: Observable<Cuenta> | null = null;


  login(
    email: string,
    password: string,
  ): Observable<TokenResponse> {
    return this.http
      .post<TokenResponse>(
        `${API_URL}/auth/login`,
        {
          email,
          password,
        },
      )
      .pipe(
        tap(
          (respuesta) => {
            this.guardarToken(
              respuesta.access_token,
            );
            if (respuesta.cuenta) {
              this.cuentaCache$ = of(respuesta.cuenta).pipe(
                shareReplay({
                  bufferSize: 1,
                  refCount: false,
                }),
              );
            }
          },
        ),
      );
  }


  precalentarServidor(): void {
    this.http
      .get(`${API_URL}/health`, { responseType: 'text' })
      .pipe(catchError(() => EMPTY))
      .subscribe();
  }


  registrar(
    datos: RegistroDatos,
  ): Observable<{
    mensaje: string;
  }> {
    return this.http.post<{
      mensaje: string;
    }>(
      `${API_URL}/auth/registro`,
      datos,
    );
  }

  registrarEstudiante(datos: RegistroEstudianteDatos): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(
      `${API_URL}/auth/registro-estudiante`,
      datos,
    );
  }


  miCuenta(forzar = false): Observable<Cuenta> {
    if (forzar || !this.cuentaCache$) {
      this.cuentaCache$ = this.http
        .get<Cuenta>(`${API_URL}/auth/mi-cuenta`)
        .pipe(
          shareReplay({
            bufferSize: 1,
            refCount: false,
          }),
          catchError((error) => {
            this.cuentaCache$ = null;
            return throwError(() => error);
          }),
        );
    }

    return this.cuentaCache$;
  }


  invalidarCacheCuenta(): void {
    this.cuentaCache$ = null;
  }


  cambiarPassword(
    passwordActual: string,
    passwordNueva: string,
  ): Observable<{
    mensaje: string;
  }> {
    return this.http.post<{
      mensaje: string;
    }>(
      `${API_URL}/auth/cambiar-password`,
      {
        password_actual: passwordActual,
        password_nueva: passwordNueva,
      },
    );
  }


  // ===================================================
  // MANEJO DEL TOKEN
  // ===================================================

  guardarToken(token: string): void {
    this.invalidarCacheCuenta();
    try {
      localStorage.setItem(
        CLAVE_TOKEN,
        token,
      );
    }
    catch {
      /*
       * Si el navegador bloquea el
       * almacenamiento, no se interrumpe
       * la aplicación.
       */
    }
  }


  obtenerToken(): string | null {
    try {
      return localStorage.getItem(
        CLAVE_TOKEN,
      );
    }
    catch {
      return null;
    }
  }


  haySesion(): boolean {
    return (
      this.obtenerToken() !== null
    );
  }


  cerrarSesion(): void {
    this.invalidarCacheCuenta();
    try {
      localStorage.removeItem(
        CLAVE_TOKEN,
      );
    }
    catch {
      /*
       * No se realiza ninguna acción
       * adicional.
       */
    }
  }
}
