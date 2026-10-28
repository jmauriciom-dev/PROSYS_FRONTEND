import {
  HttpClient,
  HttpParams,
} from '@angular/common/http';

import {
  inject,
  Injectable,
} from '@angular/core';

import {
  Observable,
} from 'rxjs';

import {
  API_CONFIG,
} from './config/api';


const API_URL = API_CONFIG.baseUrl;


export type EstadoUsuario =
  | 'pendiente'
  | 'aprobado'
  | 'rechazado';


export interface UsuarioAdmin {
  id_usuario: number;
  email: string | null;
  estado: EstadoUsuario;
  rol: string | null;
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

  accion:
    | 'aprobado'
    | 'rechazado';

  admin_email: string | null;
  afectado_email: string | null;
  afectado_nombre: string | null;
}


@Injectable({
  providedIn: 'root',
})
export class AdminService {
  private readonly http = inject(
    HttpClient,
  );


  listarUsuarios(
    estado?: EstadoUsuario,
  ): Observable<UsuarioAdmin[]> {
    let params = new HttpParams();

    if (estado) {
      params = params.set(
        'estado',
        estado,
      );
    }

    return this.http.get<UsuarioAdmin[]>(
      `${API_URL}/admin/usuarios`,
      {
        params,
      },
    );
  }


  cambiarEstado(
    idUsuario: number,
    estado: 'aprobado' | 'rechazado',
  ): Observable<UsuarioAdmin> {
    return this.http.patch<UsuarioAdmin>(
      `${API_URL}/admin/usuarios/`
      + `${idUsuario}/estado`,
      {
        estado,
      },
    );
  }


  listarAuditoria(
    limite = 50,
  ): Observable<RegistroAuditoria[]> {
    const params = new HttpParams().set(
      'limite',
      limite,
    );

    return this.http.get<
      RegistroAuditoria[]
    >(
      `${API_URL}/admin/auditoria`,
      {
        params,
      },
    );
  }


  restablecerPassword(
    idUsuario: number,
    passwordTemporal: string,
  ): Observable<{
    mensaje: string;
  }> {
    return this.http.post<{
      mensaje: string;
    }>(
      `${API_URL}/admin/usuarios/`
      + `${idUsuario}/restablecer-password`,
      {
        password_temporal:
          passwordTemporal,
      },
    );
  }
}
