import { HttpClient, HttpParams } from '@angular/common/http';

import { inject, Injectable } from '@angular/core';

import { Observable } from 'rxjs';

import { API_CONFIG } from './config/api';

const API_URL = API_CONFIG.baseUrl;

export type EstadoUsuario = 'pendiente' | 'aprobado' | 'rechazado';

export interface UsuarioAdmin {
  id_usuario: number;
  email: string | null;
  estado: EstadoUsuario;
  rol: string | null;
  roles?: string[];
  nombres: string | null;
  apellidos: string | null;
  num_dni: string | null;
  celular: string | null;
  colegiatura: string | null;
  fecha_registro: string | null;
}

export interface RegistroAuditoria {
  id_auditoria: number;
  fecha: string;

  accion: string;
  detalle: string | null;

  admin_email: string | null;
  afectado_email: string | null;
  afectado_nombre: string | null;
}

export interface FiltrosAuditoria {
  limite?: number;
  salto?: number;
  accion?: string;
  usuarioId?: number | null;
  desde?: string;
  hasta?: string;
}

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private readonly http = inject(HttpClient);

  listarUsuarios(estado?: EstadoUsuario): Observable<UsuarioAdmin[]> {
    let params = new HttpParams();

    if (estado) {
      params = params.set('estado', estado);
    }

    return this.http.get<UsuarioAdmin[]>(`${API_URL}/admin/usuarios`, {
      params,
    });
  }

  crearEstudiante(email: string, passwordTemporal: string): Observable<UsuarioAdmin> {
    return this.http.post<UsuarioAdmin>(`${API_URL}/admin/usuarios/estudiantes`, {
      email,
      password_temporal: passwordTemporal,
    });
  }

  cambiarEstado(idUsuario: number, estado: 'aprobado' | 'rechazado'): Observable<UsuarioAdmin> {
    return this.http.patch<UsuarioAdmin>(`${API_URL}/admin/usuarios/${idUsuario}/estado`, {
      estado,
    });
  }

  cambiarRol(
    idUsuario: number,
    rol: 'admin' | 'especialista',
    accion: 'agregar' | 'quitar',
  ): Observable<UsuarioAdmin> {
    return this.http.patch<UsuarioAdmin>(`${API_URL}/admin/usuarios/${idUsuario}/roles`, {
      rol,
      accion,
    });
  }

  listarAuditoria(filtros: FiltrosAuditoria | number = {}): Observable<RegistroAuditoria[]> {
    const opciones = typeof filtros === 'number' ? { limite: filtros } : filtros;
    let params = new HttpParams()
      .set('limite', opciones.limite ?? 50)
      .set('salto', opciones.salto ?? 0);
    if (opciones.accion) params = params.set('accion', opciones.accion);
    if (opciones.usuarioId != null) params = params.set('usuario_id', opciones.usuarioId);
    if (opciones.desde) params = params.set('desde', opciones.desde);
    if (opciones.hasta) params = params.set('hasta', opciones.hasta);

    return this.http.get<RegistroAuditoria[]>(`${API_URL}/admin/auditoria`, {
      params,
    });
  }

  restablecerPassword(
    idUsuario: number,
    passwordTemporal: string,
  ): Observable<{
    mensaje: string;
  }> {
    return this.http.post<{
      mensaje: string;
    }>(`${API_URL}/admin/usuarios/${idUsuario}/restablecer-password`, {
      password_temporal: passwordTemporal,
    });
  }
}
