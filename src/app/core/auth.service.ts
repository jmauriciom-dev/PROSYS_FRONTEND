import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

const API_URL = 'http://localhost:8000';
const CLAVE_TOKEN = 'prosys_token';

export interface TokenResponse {
  access_token: string;
  token_type: string;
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

export interface Cuenta {
  id_usuario: number;
  email: string | null;
  estado: string;
  rol: string | null;
  nombres: string | null;
  apellidos: string | null;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  login(email: string, password: string): Observable<TokenResponse> {
    return this.http
      .post<TokenResponse>(`${API_URL}/auth/login`, { email, password })
      .pipe(tap((resp) => this.guardarToken(resp.access_token)));
  }

  registrar(datos: RegistroDatos): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(`${API_URL}/auth/registro`, datos);
  }

  miCuenta(): Observable<Cuenta> {
    return this.http.get<Cuenta>(`${API_URL}/auth/mi-cuenta`);
  }
    cambiarPassword(
    passwordActual: string,
    passwordNueva: string
  ): Observable<{ mensaje: string }> {
    return this.http.post<{ mensaje: string }>(`${API_URL}/auth/cambiar-password`, {
      password_actual: passwordActual,
      password_nueva: passwordNueva,
    });
  }

  // ----- Manejo del token -----
  guardarToken(token: string): void {
    try {
      localStorage.setItem(CLAVE_TOKEN, token);
    } catch {
      /* si el navegador bloquea el almacenamiento, no hacemos nada */
    }
  }

  obtenerToken(): string | null {
    try {
      return localStorage.getItem(CLAVE_TOKEN);
    } catch {
      return null;
    }
  }

  haySesion(): boolean {
    return this.obtenerToken() !== null;
  }

  cerrarSesion(): void {
    try {
      localStorage.removeItem(CLAVE_TOKEN);
    } catch {
      /* nada */
    }
  }
}